# Troubleshooting

First run `node scripts/doctor.mjs` — it checks Node, FFmpeg, Chrome and
the voice model and prints the exact fix for anything missing.

## "ffmpeg: command not found"
Install FFmpeg (free): Windows `winget install Gyan.FFmpeg` · macOS
`brew install ffmpeg` · Ubuntu/Debian `sudo apt install ffmpeg`. Reopen the
terminal, run doctor again.

## First run is slow / big download
One-time downloads: headless Chrome (~170 MB, via Puppeteer/HyperFrames)
and the Kokoro voice model (~90 MB quantized). After that everything runs
offline. Total disk ≈ 1.5 GB including node_modules.

## Voice model download fails
Check internet, then re-run. The model comes from Hugging Face
(`onnx-community/Kokoro-82M-v1.0-ONNX`). Corporate/school networks sometimes
block it; try another network. The skill never asks for an API key or card.

## Render is slow
Normal: 45s at 30fps = 1,350 frames drawn by headless Chrome. Expect
minutes on a laptop, longer on old CPUs. Use `--stills` to QA first so you
only full-render once. Close heavy apps; rendering is CPU-bound, no GPU
needed. Do not lower resolution below 1080×1920 for final uploads —
platforms reward full vertical HD.

## Text cut off / overlapping in stills
Shorten the headline (≤ 7 words), remove a checklist item (≤ 4), or move
story props right (`x` 700–800) / shrink `w`. Re-run `--stills` until clean.
Limits are in `references/style-guide.md`.

## Captions slightly ahead/behind the voice
Word timing inside a sentence is interpolated from measured sentence
durations — phrase-level sync is exact, individual words can drift a
fraction of a second. Shorter sentences = tighter sync. This is expected
in v1; forced-alignment refinement is a future option.

## Urdu voice
Kokoro has no Urdu voice. Planned route: Piper TTS with a license-checked
Urdu voice (e.g. `ur_PK-fasih-medium` — verify its model card license
before use; many Piper voices are non-commercial only, so OpenAnimate
ships an allow-list, never a bundled voice file). Until that lands, options:
Hindi Kokoro voices (`hf_alpha`, `hm_omega`, weaker quality), English
voice with Urdu captions in the script, or your own recorded narration via
`node scripts/make.mjs plan.json --audio my-voice.wav`.

## Windows notes
Use PowerShell or Windows Terminal. Paths with spaces are fine. If
antivirus flags the downloaded Chrome, allow it — it is the standard
Chromium build fetched by Puppeteer. Node 20+ required (`node --version`).

## Something else broke
Re-run with the error visible: scripts print the failing step and the
command that failed. Check `openanimate-out/` — plan, timeline, HTML
composition and stills are saved there for inspection. The composition
HTML opens in any browser; scrub with `__seek(seconds)` in the console.
