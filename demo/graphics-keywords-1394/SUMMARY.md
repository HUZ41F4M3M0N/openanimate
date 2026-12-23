# Graphics/craft keywords 110 -> 1,394 (2026-12-23, local only)
Approved: "Haan, OpenAnimate repo mein code chala kar saare 1,394 keywords add karo"
Total exactly 1,394 = graphics 915 + cinematography 198 + character-design 121 + video-editing 100 + animation 60.
Core 110 unchanged (camera->cinematography, motion->animation, rest->graphics); 1,284 new original entries in scripts/lib/kw-data-*.mjs (8 files), each id/name/category/field/what/applyTo/phrase{target}/Roman Urdu-Hindi gloss.
All definitions/guidance original; generic craft terms only; nothing copied from Prompting Atlas.
CLI: node scripts/graphics.mjs count|categories|fields|list <field>|search <words>|prompt|audit
Verify: demo/graphics-keywords-1394/verify.mjs 17/17; graphics-polyhaven verify 23/23; doctor green (1394); MCP smoke 26/26.
Honest limits: keywords are guidance/recipes for host AI/Brain/renderer; only a subset (interior-mapping, rim-light, volumetrics, depth-fog, AO, particle-dust, subsurface, normal-detail, instancing) actually renders in Three.js today. Rest guide prompts/plans. Proof video is illustrated field cards, not a 3D render.
Not published/committed/pushed. HEAD v6.0.0.
