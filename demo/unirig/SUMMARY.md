# UniRig external link — summary (2026-12-22, local only, not published)

UniRig (VAST-AI-Research/UniRig, MIT code, SIGGRAPH 2025) auto-rigs 3D
meshes: skeleton prediction + skinning -> rigged `.glb`. Linked into
OpenAnimate as an external optional companion like official Sculta/REA —
never bundled, install stays light and CPU-friendly.

## Proven live (before this integration)
On Huzaifa's free Google Colab Tesla T4 (15 GB), 2026-12-22: one cell,
~6 minutes — `giraffe.glb` -> skeleton `.fbx` (636K) -> skin `.fbx`
(773K) -> `giraffe_rigged.glb` (6.4 MB). He downloaded the rigged file
and saved/renamed his notebook `UniRig-OpenAnimate` in Drive.
T4 patches required (FlashAttention needs Ampere+): `flash_attention_2`
-> `sdpa` in configs/src, `enable_flash=True` -> `False` in
`src/model/pointcept/models/PTv3Object.py`.

## What was built
- `scripts/lib/unirig-recipe.mjs` — single source of truth: UNIRIG facts,
  `unirigRecipe({model})` (exact proven 15-line one-cell recipe, model
  parameterised), `unirigNotebook({model})` (9-cell Colab notebook:
  intro, GPU check, setup+example, upload-your-model, rig, download),
  `checkUniRig()` (honest local GPU detection via nvidia-smi),
  `unirigAbout()`.
- `scripts/unirig.mjs` — CLI `--check | --recipe [--model path] |
  --notebook [out.ipynb] | --about`.
- MCP `openanimate_unirig` (check/recipe/about); tool count 21 -> 22
  (README, mcp/README, server log line, demo/mcp test updated; stale
  "19 tools" log line fixed). MCP doctor gains `unirig-auto-rigging`.
- Doctor line: external link present, GPU detected or honest no-GPU +
  Colab route, recipe/notebook ok. Green on this no-GPU VM.
- README + SKILL.md section 4e, THIRD_PARTY_LICENSES external-companions
  entry: MIT, credit VAST-AI-Research, NVIDIA GPU >= 8 GB VRAM or free
  Colab T4, ~6 min, T4 patches, honest limits.
- This folder: `verify.mjs`, `plan.json`, `unirig-proof.mp4`,
  `unirig-sheet.png`, `UniRig-OpenAnimate.ipynb` (generated),
  `recipe-colab-cell.txt` (generated), `qa-frames/`, `out/`.

## Tests
- `node demo/unirig/verify.mjs` — **36/36 passed** (every proven recipe
  step + both patches, parameterisation, notebook JSON/cells/GPU
  metadata, honest no-GPU check, docs licence/GPU/limit, CLI smoke,
  MCP tools/list = 22 + check/recipe/about responses).
- `node scripts/doctor.mjs` — all green, exit 0, UniRig line present.
- `node demo/mcp/test-mcp.mjs` — **ALL 28 MCP CHECKS PASSED**
  (incl. `unirig-auto-rigging:ok` in doctor tool).
- Proof video `unirig-proof.mp4`: 31.8s, 1080x1920, h264+aac, 8.24 MB,
  `scripts/qa.mjs` QA passed; sheet + QA frames eyeballed (no cut text).
  Flow: 3D model no bones -> UniRig haddiyan -> bones join body ->
  rigged GLB -> free Colab T4 -> one-cell recipe -> honest limit.

## Honest limits
- Rigged `.glb` playback inside OpenAnimate does NOT exist yet — 3D
  today is Three.js shapes + Poly Haven textures; glTF model import +
  bone animation is the next step. Rigged files play in Blender /
  three.js / any glTF viewer meanwhile.
- Skeleton quality varies by model; eyeball bones before trusting skin.
- Needs NVIDIA CUDA GPU >= 8 GB VRAM; free Colab T4 works but GPU
  availability is not guaranteed and Colab deletes files on runtime
  reset — download results, save notebook in Drive.
- Weights licence MIT per Hugging Face card reporting (not directly
  re-verified here); trained on Articulation-XL2.0 (CC-BY-4.0) —
  credit VAST-AI-Research when redistributing rigged output.
- Recipe pinned to proven versions (torch 2.5.1+cu124, Python 3.11);
  upstream changes could break it — re-prove before changing pins.

## Publish state
Local only. Nothing committed, pushed, or published; GitHub untouched
(HEAD still v5.0.1 `5002455`). Existing unpublished local stack
(Urdu/Hindi 1-4, faceless, 100k humans, graphics/Poly Haven) preserved.
Publish remains Huzaifa's decision.
