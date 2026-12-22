# Step 1 — Roman Urdu + Roman Hindi (equal importance)

Built locally 2026-12-21, NOT published. Proof: `roman-proof.mp4`
(15.6s, 1080×1920, QA passed) — scene 1 Roman Urdu input spoken by
Fasih with Urdu Nastaliq captions, scene 2 Roman Hindi input spoken
by Indic Hindi female with Devanagari captions. Sheet:
`roman-sheet.png`. Verify: `node demo/roman-hindustani/verify.mjs`
(31/31).

## What works
- 604-word original shared-Hindustani dictionary (pronouns, verb
  forms, family, time, nature, body, food, numbers, names incl.
  Huzaifa/Priya, cities, English loanwords) — every word carries
  BOTH Urdu and Devanagari forms.
- Divergence kept honest: assalam/shukriya/bohat vs
  namaste/dhanyavaad/bahut; the word the user wrote is never
  rewritten, only the script follows the chosen language.
- Auto-detect Urdu vs Hindi from marker words; purely shared
  sentences ("Aaj hum kahani sunenge") are flagged ambiguous —
  force with `--lang ur|hi`. Generate message route converts
  automatically and picks the native voice; ambiguous text without
  `--language` stays unconverted rather than guessed.
- Numbers → native digits (۱۰۰ / १००), code-switching loanwords
  (video, mobile, subscribe), phonetic fallback for unknown words
  (reported in `unknownWords`, draft-labelled).
- CLI `scripts/roman-hindustani.mjs`, old `scripts/roman-urdu.mjs`
  kept working; MCP `openanimate_roman_urdu` modes auto/to-urdu/
  to-hindi/detect/to-roman/translate (still 19 tools); doctor line
  updated; README/SKILL updated.

## Honest limits
- Dictionary+rules, not a neural transliterator: rare/unknown words
  get phonetic guesses (Urdu guesses can miss exact spelling, e.g.
  silent letters); always draft-labelled, check before publishing.
- IndicXlit/IndicTrans2 weights were gated/login-only when checked
  2026-12-21 — no signup made; companion remains optional external.
- Reverse native→Roman is dictionary-grade only.
- Signature voices for Urdu/Hindi are Step 2 (not this step).
