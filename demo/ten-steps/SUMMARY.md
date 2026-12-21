# OpenAnimate — 10 steps summary (2026-12-21, local, unpublished)

| # | Step | Status | Measured / proof | Honest limit |
|---|---|---|---|---|
| 1 | Wikimedia real sounds | Done | Bell downloaded: Prague St Vitus ringing, Public domain, credits in cache; cue `real:bell` mixed in showcase; licence gate verify 17/17 | Only curated queries tested live (bell); offline synth fallback |
| 2 | Brain Qwen3-4B | Done | Model 2,497,280,256 bytes complete; 4-scene plan generated `brain-plan.json`, quality good; 851.7s under heavy parallel load (~0.3 tok/s incl load) | Slow on this CPU; Urdu/Hindi generation not measured; draft, check facts |
| 3 | Roman Urdu bridge | Partial | Dictionary bridge: greeting/Huzaifa/Namaste correct Urdu script; torch+transformers installed in venv | IndicTrans2 HF repos gated/login-only (401) — no signup made; IndicXlit fairseq build failed; translation refused honestly |
| 4 | Karaoke captions | Done | ASS \k tags + Nastaliq font verify; showcase captionStyle karaoke-ass burned in | Urdu RTL burn-in frame check in sheet |
| 5 | Anime.js motion | Done | Scene 1 stagger-rise seekable; showcase stills/video | Motion variants share stagger/draw treatment |
| 6 | Render speed | Done | Parallel chunks implemented; on this 8GB VM workers=2/4 ffmpeg was OOM-killed, single-worker JPEG frames finished showcase in 4m27s (963 frames) | Benchmark numbers in final report; overhead on short videos |
| 7 | Icons/fonts/avatars | Done | Assets verify passed; 72 Tabler icons, OFL fonts incl Urdu/Hindi, DiceBear CC0 local; sheet `demo/assets/assets-sheet.png` | Subset only, not full libraries |
| 8 | Charts/diagrams/code | Done | Data-scenes verify passed, proof video 9.0s, PSNR determinism 51.36dB; sheet | Optional deps must be installed |
| 9 | Three.js 3D | Partial | Rocket scene renders headless (inline Three MIT, IIFE wrap); showcase scene 5 | Kenney site 403 — no Kenney files bundled; original low-poly shapes only |
| 10 | Install/publish pack | Done | Install-pack verify 10/10; server.json prepared not submitted; pixelmatch gate; YouTube dry-run, confirm without OAuth refused | No account connected, nothing uploaded/published |

Nothing published, pushed, committed, posted or uploaded.
Showcase: `demo/ten-steps/ten-steps-showcase.mp4` 1080x1920 32.1s 5.09MB, QA passed, karaoke frame checked, sheet `ten-steps-sheet.png`.
