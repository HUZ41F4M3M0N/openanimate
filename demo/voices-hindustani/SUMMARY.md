# Hindi + Urdu voices — Step 2 (2026-12-23)

Local only, not published. Research: Step 1 report
(`~/workspace/openanimate-hindi-urdu-voices-research.md`).

## Working now (in the 255 voices, CPU, download-on-first-use)

| Voice | Language | Licence | Download | Proof |
|---|---|---|---|---|
| `nawa-ur-female` | Urdu F | MIT (Mahwiz Khalil; verified live 2026-12-23: HF card + GitHub LICENSE) | ~12 MB ONNX fp16 | 6.12s test line, peak −1.0 dB; Ears/Whisper turbo transcript near-exact Urdu |
| `nawa-ur-male` | Urdu M | MIT | shared | 5.36s, peak −0.9 dB |
| `matcha-ur` | Urdu single speaker (gender unstated upstream) | Apache-2.0 (AhsanTalal; data CC-BY-4.0) | ~64 MB ONNX fp16 | 6.19s, peak −1.0 dB; not ASR-verified (Ears ur route returned empty for this file) |
| Kokoro `hf_alpha`/`hf_beta`/`hm_omega`/`hm_psi` | Hindi F/F/M/M | Apache-2.0 | already cached | now native Devanagari via espeak-ng `hi` G2P; hf_alpha 5.90s, Ears transcript intelligible Hindi |

Counts, honestly separated:
- Urdu working real voices: 2 → **5** (+2 signature presets, +4 companion artists = 9 real + presets)
- Hindi working native: Indic Tiny 2 + Kokoro native 4 = **6** (+2 signature presets, +15 companion artists = 21 real + presets)
- Total registry voices: 252 → **255**. Companions are NOT in that count.

## Companion artists (link-only, 19: Hindi 15, Urdu 4)

`node scripts/voices-hindustani.mjs list|recipe <id>` — Indic-Speak
Kavya/Suhani/Amit + Saba/Zaid, 14 expression styles (conditional Indic
Open Model License, gated); Veena 4 (Apache-2.0, 3B); Svara Hindi F/M
+ emotion tags (Apache-2.0, 3B); Indic Parler-TTS Rohit/Divya/Aman/
Rani (Apache-2.0, gated, 0.94B); IIT Madras FastSpeech2 Hindi/Urdu
F/M (CC-BY-4.0). Selecting a companion id errors with its recipe.
Heavy models were not run here (VM ~7 GB RAM, no GPU): gated/3B =
recipe only, never claimed working.

### FastSpeech2 proven recipe (all 4 voices ran on CPU, 2026-12-23)

Wav evidence in `~/.cache/openanimate/voices-hindustani/fastspeech2/out/`
(Hindi F 3.36s F0 233Hz, Hindi M 3.70s 110Hz, Urdu F 3.88s 225Hz,
Urdu M 4.33s 131Hz; Urdu F/M files differ by sha256 despite equal size).
Heavy: ~679 MB models + ~717 MB venv, cold 46–80s/sentence, synthesis
~4x realtime — companion tier, not in-renderer.

```bash
python3 -m venv ~/.cache/openanimate/voices-hindustani/fs2-venv
V=~/.cache/openanimate/voices-hindustani/fs2-venv/bin
$V/pip install torch --index-url https://download.pytorch.org/whl/cpu
$V/pip install --no-deps "espnet==202511"   # espnet 202308 dead on py3.12
$V/pip install typeguard configargparse humanfriendly scipy soundfile \
  hydra-core omegaconf pandas indic-num2words indic-unified-parser g2p-en \
  "setuptools==73.0.1" librosa torch_complex kaldiio h5py "jamo==0.4.1" \
  "pypinyin<=0.44.0" espnet-tts-frontend editdistance opt-einsum protobuf \
  pyworld "asteroid_filterbanks==0.4.0" ci_sdr "fast-bss-eval==0.1.3" matplotlib
$V/pip install torchaudio --index-url https://download.pytorch.org/whl/cpu
# models: k-m-irfan/Fastspeech2_HS_Flask_API models/{hindi,urdu}/{female,male}
# Urdu: bypass shipped preprocessor (crashes), feed raw Urdu chars.
```

Credit: COPYRIGHT 2023, Speech Technology Consortium, Bhashini, MeiTY
and by Hema A Murthy & S Umesh, IIT Madras. CC-BY-4.0.

## Rejected (unchanged)

Piper Hindi (CC BY-NC-SA/Lessac), XTTS-v2 (CPML), Meta MMS (CC-BY-NC),
F5 base (CC-BY-NC), Sooktam-2 (non-commercial card), edge-tts/Azure/
Google (no commercial grant), no-licence fine-tunes.

## Honest limits

- Nawa: formal/religious Urdu training bias, Latin words dropped,
  numbers must be words, male weaker (upstream listening test 3.25/5).
  int8 ONNX unsupported by onnxruntime-node (ConvInteger) — fp16 used.
- Matcha Urdu: single speaker, gender unstated, not ASR-verified here.
- Kokoro Hindi G2P needs optional piper-phonemize-node (GPL-3.0
  espeak-ng component); without it, error points to Indic Tiny.
- Companions need GPU/gated terms; expressions exist only there
  (Indic-Speak styles, Svara tags) until Step 3 variations.
- Roman route defaults unchanged (Rayan Urdu / Noor Hindi signature).

## Files / tests

- `scripts/lib/voice-hindustani.mjs`, `scripts/voices-hindustani.mjs`,
  engines in `scripts/tts.mjs`, registry in `scripts/lib/voice.mjs`,
  doctor line, README/SKILL/THIRD_PARTY_LICENSES/mcp counts 255.
- `demo/voices-hindustani/verify.mjs` 24/24; signature verify 21/21;
  doctor all green; MCP smoke (see report).
- Proof: `voices-proof.mp4` 55.2s 1080x1920 h264+aac QA passed,
  `voices-sheet.png` eyeballed clean, `voices-sampler.mp3`.
