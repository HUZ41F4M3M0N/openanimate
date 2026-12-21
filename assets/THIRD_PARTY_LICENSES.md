# Third-party licences — bundled assets & optional data-scene engines

OpenAnimate itself is MIT. The assets below ship inside `assets/` or are
loaded as optional npm dependencies. Parent integration note: merge this
file into the top-level licence record when publishing; keep the licence
files next to the assets they cover.

## Bundled in `assets/` (~610 KB total)

### Tabler Icons — subset (MIT)
- 72 outline icons in `assets/icons/tabler/*.svg`, curated for reels
  (hooks, CTAs, stats, tech, people). **No brand logos.**
- Source: `@tabler/icons` 3.61.0 — https://github.com/tabler/tabler-icons
- Licence: MIT. Full text: `assets/icons/LICENSE-tabler.txt`
  (Copyright (c) 2020-2026 Paweł Kuna).

### Fonts — Fontsource subsets (SIL Open Font License 1.1)
Woff2 subsets only (not whole families). Each family folder carries its
`OFL.txt`. OFL allows bundling/embedding/commercial use; the font files
must not be sold on their own and modified versions must not keep a
Reserved Font Name.

| Family | Package | Subsets/weights shipped | Coverage |
|---|---|---|---|
| Inter | `@fontsource/inter` 5.3.2 | latin 400/700/800 | Latin UI/headlines |
| Noto Nastaliq Urdu | `@fontsource/noto-nastaliq-urdu` 5.3.1 | arabic 400/700 | **Urdu/Arabic script** |
| Noto Sans Devanagari | `@fontsource/noto-sans-devanagari` 5.3.2 | devanagari 400/700 + latin 400/700 | **Hindi/Devanagari** |
| JetBrains Mono | `@fontsource/jetbrains-mono` 5.3.1 | latin 400/700 | Code scenes |

### DiceBear avatars — CC0 styles only (no files bundled)
- No avatar files ship; SVGs are generated locally at render time by
  the optional `@dicebear/core` + `@dicebear/collection` 9.4.3 library
  (code MIT). The hosted `api.dicebear.com` is **non-commercial only**
  and is never called.
- Allowlist = the 12 styles whose design licence is **CC0 1.0**, read
  from each style package's `LICENSE` file (2026-12-21):
  `glass`, `identicon`, `rings`, `shapes`, `thumbs`, `pixel-art`,
  `pixel-art-neutral` (DiceBear); `lorelei`, `lorelei-neutral`
  (Lisa Wischofsky); `notionists`, `notionists-neutral` (Zoish);
  `open-peeps` (Pablo Stanley).
- All other DiceBear styles (CC BY 4.0 or artist terms, e.g.
  adventurer, bottts, micah, avataaars) are **rejected** by
  `scripts/lib/assets.mjs` — they are not bundled and cannot be picked.

## Optional npm dependencies (not bundled, install on demand)

| Engine | Package/version verified | Licence | Used for |
|---|---|---|---|
| Apache ECharts | `echarts` 6.1.0 | Apache-2.0 (some embedded d3 files BSD-3-Clause per its LICENSE/NOTICE) | `type:"chart"` scenes, SSR SVG |
| Mermaid | `mermaid` 13.0.0 | MIT | `type:"diagram"` scenes, SVG in headless Chrome |
| Shiki | `shiki` 4.7.0 | MIT (grammars/themes carry their own permissive licences; keep its NOTICE) | code highlighting |
| Shiki Magic Move | `@shikijs/magic-move` 4.7.0 (the old `shiki-magic-move` 1.4.0 name is a deprecated alias) | MIT | keyed token diff between code steps |
| DiceBear | `@dicebear/core` 9.4.3 + `@dicebear/collection` 9.4.3 | MIT code; CC0 designs per allowlist above | `avatar` scene field |
