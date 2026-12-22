# Graphics keywords + Poly Haven — summary

Connected locally 2026-12-22 on Huzaifa's exact Haan. Nothing
published, GitHub untouched.

## 1. Graphics keywords (original system)
- 35 keywords in 6 categories (geometry/material/lighting/
  atmosphere/camera/motion): interior-mapping, instancing-variation,
  volumetrics, ambient-occlusion, rim-light, subsurface-scattering,
  depth-fog, bloom, film-grain, secondary-motion, idle-life, …
- Rule: keyword + exact target detail. Unpaired/unknown picks fail
  audit; vague "more realistic" alone is flagged.
- CLI `scripts/graphics.mjs list|search|prompt|audit`; MCP
  `openanimate_graphics_keywords` (list/search/prompt/audit).
- Plan: scene `"graphics":[{keyword,target}]` or `three.graphics`.
- Renderer implements: interior-mapping (warm room boxes behind
  windows), instancing-variation (varied plant/rock clones),
  volumetrics (fog + soft light cone), depth-fog/atmospheric,
  ambient-occlusion (contact shadow), rim-light, particle-dust,
  subsurface/translucency (emissive), normal-detail (texture bump).
  Other keywords are prompt/audit vocabulary for host AI / Brain.

## 2. Poly Haven CC0 assets
- Verified live 2026-12-22: all assets CC0 (commercial, no
  attribution required); API free, no key, descriptive User-Agent;
  credits recorded per download anyway.
- CLI `scripts/polyhaven.mjs --search/--download/--list/--check`;
  MCP `openanimate_polyhaven`. Cache
  `~/.cache/openanimate/polyhaven` (outside repo, install light),
  MD5 checksum verified, credits.json provenance.
- Live proof: searched "brick wall", downloaded `dark_brick_wall`
  1k diffuse. Use: `three:{shape:"house", texture:"dark_brick_wall"}`.
- Models/HDRIs: search + download to cache supported; in-renderer
  use today is textures (glTF model import is a later step).
- Offline / not downloaded: original flat colours fallback, never
  a broken render.

## Proof
- `graphics-proof.mp4` 13.1s 1080×1920 h264+aac, QA passed:
  scene 1 flat house, scene 2 Poly Haven brick + interior-mapping +
  instancing-variation + volumetrics + AO, scene 3 rim-light +
  particle-dust + depth-fog tree. Frames eyeballed: brick texture
  clearly visible, windows glow, plants varied.
- `graphics-sheet.png` before/after stills.
- Verify 18/18 (`verify.mjs`, offline injected fetch), MCP smoke
  ALL 26 PASSED (21 tools), doctor green with both new lines.

## Honest limits
- Keyword effects in the built-in renderer are stylised
  approximations, not a AAA engine; prompt vocabulary is the bigger
  win for host-AI scene generation.
- Texture applies to box geometry + ground; full PBR map sets
  (normal/roughness/AO separate files) and glTF models not yet
  rendered in-scene.
- 3D canvas sits low in frame and the character overlaps its edge
  (existing extras layout, unchanged).
