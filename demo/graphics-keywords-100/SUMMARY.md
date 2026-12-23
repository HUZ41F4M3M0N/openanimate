# Graphics keywords 35 -> 110 (2026-12-23, local only, unpublished)

Approved by Huzaifa: "Haan, OpenAnimate repo mein code chala kar graphics keywords 100+ tak barhao"

## Counts (110 total, 75 new)
- lighting (roshni) 18 (+10), camera 20 (+12), geometry 15 (+12)
- style 14 (new group), sound (awaz) 14 (new), typography (likhai) 13 (new)
- material 7, atmosphere 5, motion 4 (unchanged)
- Original 35 entries unchanged; new entries carry Urdu/Hindi Roman gloss
  (searchable: `node scripts/graphics.mjs search "goonj"` -> reverb-tail).

## Originality
Generic craft terms only (rim light, kerning, reverb...). Every definition
and guidance line written originally for OpenAnimate. Nothing copied from
promptingatlas.com (no licence found there; no text/images taken).

## Use
- CLI: `node scripts/graphics.mjs list [category]|count|categories|search "words"|prompt "scene" keyword="target"|audit plan.json`
- Plan field unchanged: `"graphics":[{"keyword":"rim-light","target":"barista silhouette"}]`
- Rule unchanged: keyword + exact target, vague quality words fail audit.

## Verify
- demo/graphics-polyhaven/verify.mjs extended: 23/23 (was 18/18)
- doctor + MCP smoke: see delivery report

## Honest limits
- Keywords are guidance/recipes for a host AI / Brain / renderer; only the
  previously implemented subset renders natively in Three.js (interior-mapping,
  instancing-variation, volumetrics, depth-fog, ambient-occlusion, rim-light,
  particle-dust, subsurface, normal-detail). Others approximate or guide prompts.
- Sound/typography keywords guide mixing/layout decisions; they do not by
  themselves synthesize audio or typeset — existing voice/caption systems do that.
- Proof video is an illustrated before/after sheet, not a full 3D render.
