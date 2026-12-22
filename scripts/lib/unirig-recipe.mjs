// UniRig external companion — single source of truth for the proven recipe.
// UniRig (VAST-AI-Research/UniRig, MIT, SIGGRAPH 2025) auto-rigs 3D meshes:
// skeleton prediction + skinning weights -> rigged .glb. It needs an NVIDIA
// CUDA GPU with >= 8 GB VRAM, so it is NEVER bundled with OpenAnimate — this
// module only carries the link, the honest limits, and the one-cell recipe
// proven live on a free Google Colab Tesla T4 (15 GB) on 2026-12-22:
// giraffe.glb -> skeleton .fbx (636K) -> skin .fbx (773K) ->
// giraffe_rigged.glb (6.4M) in about 6 minutes.
// T4 patches are part of the recipe: FlashAttention needs Ampere or newer,
// so attention falls back to sdpa and the skin model's flash path is off.
import { execFileSync } from "node:child_process";

export const UNIRIG = {
  name: "UniRig",
  repo: "https://github.com/VAST-AI-Research/UniRig",
  credit: "VAST-AI-Research (Tsinghua + Tripo/VAST), SIGGRAPH 2025",
  licence: "MIT (code; weights MIT per Hugging Face card reporting; trained on Articulation-XL2.0, CC-BY-4.0)",
  needs: "NVIDIA CUDA GPU with >= 8 GB VRAM — or a free Google Colab T4 GPU (15 GB)",
  proven: "2026-12-22 on free Colab Tesla T4: giraffe.glb -> giraffe_rigged.glb (6.4 MB) in ~6 minutes, one cell",
  inputs: ".obj / .fbx / .glb / .vrm mesh in, rigged .glb out",
  limits: [
    "Skeleton quality varies by model — a missing tail/wing/limb bone makes skinning degrade; eyeball the skeleton before trusting the skin.",
    "Rigged .glb playback inside OpenAnimate does not exist yet: OpenAnimate 3D is Three.js shapes + Poly Haven textures today; glTF model import + bone animation is the next step. Until then the rigged file plays in Blender / three.js / any glTF viewer.",
    "Colab is ephemeral: runtime reset deletes files. Download the rigged .glb and save/rename the notebook in Drive before closing.",
    "Free Colab GPU is not guaranteed (busy hours may give no GPU); Kaggle free GPU is the other no-card route.",
  ],
};

// The exact proven one-cell recipe. `model` is the input mesh path inside the
// Colab runtime (default: UniRig's bundled giraffe example); outputs land in
// results/<name>_skeleton.fbx, results/<name>_skin.fbx, results/<name>_rigged.glb.
export function unirigRecipe({ model = "examples/giraffe.glb" } = {}) {
  const base = model.split("/").pop().replace(/\.[^.]+$/, "") || "model";
  return [
    `!git clone https://github.com/VAST-AI-Research/UniRig`,
    `!apt-get install -y -q git-lfs > /dev/null 2>&1; cd /content/UniRig && git lfs pull`,
    `!pip install -q uv`,
    `!uv venv /content/unirig-env --python 3.11`,
    `!uv pip install --python /content/unirig-env/bin/python torch==2.5.1 torchvision --index-url https://download.pytorch.org/whl/cu124`,
    `!uv pip install --python /content/unirig-env/bin/python transformers==4.51.3 python-box einops omegaconf pytorch_lightning lightning addict timm fast-simplification bpy==4.2 trimesh open3d pyrender huggingface_hub wandb numpy==1.26.4 spconv-cu124`,
    `!uv pip install --python /content/unirig-env/bin/python torch_scatter torch_cluster -f https://data.pyg.org/whl/torch-2.5.0+cu124.html`,
    `!uv pip install --python /content/unirig-env/bin/python https://github.com/Dao-AILab/flash-attention/releases/download/v2.7.4.post1/flash_attn-2.7.4.post1+cu12torch2.5cxx11abiFALSE-cp311-cp311-linux_x86_64.whl`,
    `!grep -rl "flash_attention_2" /content/UniRig/configs /content/UniRig/src | xargs sed -i 's/flash_attention_2/sdpa/g'`,
    `!sed -i 's/enable_flash=True/enable_flash=False/g' /content/UniRig/src/model/pointcept/models/PTv3Object.py`,
    `%cd /content/UniRig`,
    `!PATH=/content/unirig-env/bin:$PATH bash launch/inference/generate_skeleton.sh --input ${model} --output results/${base}_skeleton.fbx`,
    `!PATH=/content/unirig-env/bin:$PATH bash launch/inference/generate_skin.sh --input results/${base}_skeleton.fbx --output results/${base}_skin.fbx`,
    `!PATH=/content/unirig-env/bin:$PATH bash launch/inference/merge.sh --source results/${base}_skin.fbx --target ${model} --output results/${base}_rigged.glb`,
    `!ls -lh results/`,
  ].join("\n");
}

// Ready-to-upload Colab notebook: intro, GPU check, proven setup+rig cell
// (giraffe example), upload-your-own-model cell, download cell.
export function unirigNotebook({ model = "examples/giraffe.glb" } = {}) {
  const base = model.split("/").pop().replace(/\.[^.]+$/, "") || "model";
  const md = (src) => ({ cell_type: "markdown", metadata: {}, source: src.split("\n").map((l) => l + "\n") });
  const code = (src) => ({ cell_type: "code", execution_count: null, metadata: {}, outputs: [], source: src.split("\n").map((l) => l + "\n") });
  return {
    nbformat: 4, nbformat_minor: 0,
    metadata: {
      kernelspec: { display_name: "Python 3", name: "python3" },
      language_info: { name: "python" },
      accelerator: "GPU",
      colab: { provenance: [], gpuType: "T4" },
    },
    cells: [
      md(`# UniRig + OpenAnimate — auto-rig any 3D model on a free GPU

[UniRig](${UNIRIG.repo}) (${UNIRIG.credit}; ${UNIRIG.licence}) predicts a skeleton for a 3D mesh and skins it, giving you a rigged \`.glb\` you can pose/animate.

**Before you run:** Runtime → Change runtime type → **T4 GPU** → Save. UniRig needs an NVIDIA GPU with >= 8 GB VRAM; the free Colab T4 (15 GB) is enough — this exact notebook was proven live on 2026-12-22 (giraffe -> rigged .glb in ~6 minutes).

**Honest limits:** skeleton quality varies (check the bones); Colab files vanish when the runtime resets, so download your result and save this notebook in Drive; rigged .glb playback inside OpenAnimate is not built yet (glTF import is the next step) — the file plays in Blender / three.js / any glTF viewer meanwhile.`),
      code(`!nvidia-smi`),
      md(`## 1. Setup + rig the example giraffe (one cell, ~6 minutes)
Installs everything in a Python 3.11 venv, applies the T4 patches (FlashAttention needs Ampere+; T4 uses sdpa), then skeleton -> skin -> merge.`),
      code(unirigRecipe({ model })),
      md(`## 2. Rig YOUR model
Run this cell, pick your \`.glb\` / \`.obj\` / \`.fbx\` / \`.vrm\` file, then run the next cell. (Setup above must have run once in this runtime.)`),
      code(`from google.colab import files
uploaded = files.upload()
MODEL = '/content/' + next(iter(uploaded))
print('model:', MODEL)`),
      code(`import os
base = os.path.splitext(os.path.basename(MODEL))[0]
%cd /content/UniRig
!PATH=/content/unirig-env/bin:$PATH bash launch/inference/generate_skeleton.sh --input {MODEL} --output results/{base}_skeleton.fbx
!PATH=/content/unirig-env/bin:$PATH bash launch/inference/generate_skin.sh --input results/{base}_skeleton.fbx --output results/{base}_skin.fbx
!PATH=/content/unirig-env/bin:$PATH bash launch/inference/merge.sh --source results/{base}_skin.fbx --target {MODEL} --output results/{base}_rigged.glb
!ls -lh results/`),
      md(`## 3. Download your rigged model (do this before closing — Colab deletes files)`),
      code(`from google.colab import files
files.download('/content/UniRig/results/${base}_rigged.glb')`),
    ],
  };
}

// Honest local check: is there an NVIDIA GPU here? Never throws, never
// pretends. No GPU -> point at the free Colab route.
export function checkUniRig() {
  let gpu = null;
  try {
    const out = execFileSync("nvidia-smi",
      ["--query-gpu=name,memory.total", "--format=csv,noheader"],
      { encoding: "utf8", timeout: 5000 }).trim();
    if (out) {
      const [name, mem] = out.split(",").map((s) => s.trim());
      gpu = { name, vram: mem };
    }
  } catch { /* no nvidia-smi / no GPU — honest null */ }
  const recipe = unirigRecipe();
  const recipeOk = recipe.includes("flash_attention_2/sdpa") &&
    recipe.includes("enable_flash=False") &&
    recipe.includes("generate_skeleton.sh") &&
    recipe.includes("generate_skin.sh") &&
    recipe.includes("merge.sh");
  let notebookOk = false;
  try { notebookOk = unirigNotebook().cells.length >= 6; } catch { /* stays false */ }
  return {
    available: true, // the link/recipe/notebook are always available
    gpu,
    detail: gpu
      ? `external companion linked (MIT, ${UNIRIG.repo}); local GPU ${gpu.name} ${gpu.vram} — recipe/notebook ready (node scripts/unirig.mjs)`
      : `external companion linked (MIT, ${UNIRIG.repo}); no local NVIDIA GPU detected — use free Google Colab T4 route (node scripts/unirig.mjs --notebook); recipe ${recipeOk ? "ok" : "BROKEN"}, notebook ${notebookOk ? "ok" : "BROKEN"}`,
    recipeOk, notebookOk,
  };
}

export function unirigAbout() {
  return {
    ...UNIRIG,
    how: "node scripts/unirig.mjs --check | --recipe [--model path] | --notebook [out.ipynb] | --about",
    note: "External optional companion like Sculta/REA: linked, never bundled. OpenAnimate install stays light and CPU-friendly; rigging happens on your NVIDIA GPU or free Colab T4.",
  };
}
