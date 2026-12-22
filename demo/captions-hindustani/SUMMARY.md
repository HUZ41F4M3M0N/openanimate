# Step 4 — Captions Urdu + Hindi, both scripts clean (equal)

Built locally 2026-12-22, NOT published. Proof:
`captions-proof.mp4` (30.4s, 1080×1920, QA passed) — 6 scenes,
Urdu/Hindi alternating, styles word-highlight / karaoke-highlight /
shadow-box (mixed English + numbers) / minimal, signature voices.
Sheets: `captions-sheet.png`, `captions-zoom.png` (caption crops),
`karaoke-sheet.png` (ASS/libass burn). Verify:
`node demo/captions-hindustani/verify.mjs` (25/25).

## Fixes
- **Bundled fonts now auto-load**: Urdu/Hindi text in a plan (or
  language ur/hi) automatically includes the bundled OFL Noto
  Nastaliq Urdu / Noto Sans Devanagari @font-face. Before, without an
  explicit `font` field captions silently used system fonts (tofu on
  a clean machine).
- **Nastaliq**: line-height 1.95 (no clipped ascenders/descenders),
  real 700 weight (no synthetic-900 smear), gold colour+glow
  highlight instead of a filled box / inset underline over deep
  descenders, per-word bidi isolation (mixed English/numbers keep
  order), small styles floored to phone-readable size (minimal
  74px), typewriter/outline/sticker styles no longer destroy
  shaping.
- **Devanagari**: line-height 1.5 (matras/conjuncts unclipped),
  real 700, highlight padding so i-matra/reph are not cut, same
  size floors and style guards.
- **Caption cards width-aware**: Urdu ≤26 chars, Hindi ≤30 (was
  flat 4 words — long words overflowed the safe width), break and
  timing on Urdu/Hindi punctuation (۔ ؟ ، ।).
- **Karaoke ASS per-language styles**: Urdu Nastaliq / Hindi
  Devanagari / English in one mixed video (Hindi was set in
  "Noto Sans" — no Devanagari glyphs; one RTL card forced Nastaliq
  on every card). RTL word order fixed: libass lays text
  left-to-right, so Urdu words are emitted in visual order with
  absolute `\kt` timing — fill follows speech right-to-left
  (frame-verified). Doctor reports system-font presence.

## Honest limits
- Karaoke ASS burn uses SYSTEM fonts (bundled fonts are woff2 for
  the HTML renderer; libass cannot load woff2). HTML burned
  captions (default) always use the bundled fonts.
- Nastaliq caption cards are tall by nature (1.95 line-height);
  shadow-box Urdu is sized down to compensate, but a 2-line Urdu
  card still covers more scene than Latin.
- Word timing is estimated from chunk durations (not forced
  alignment) unless Ears timestamps are supplied.

All 4 steps (Roman Urdu/Hindi, signature voices, Ears accuracy,
captions) are complete locally. Publish pending Huzaifa's decision.
