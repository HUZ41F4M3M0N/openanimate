# Faceless formats — analysis of uploaded faceless-shorts zip (2026-12-22)

Read-only analysis; no zip code was run, nothing copied, GitHub untouched.

## Zip mein kya tha
6 faceless styles (3D what-if, mystery, 2D x-ray, stick survival, paper
history, cartoon true-story), each with style guide + example project;
Kokoro voice + Whisper word timing; word-synced captions; procedural
sound; headless-Chrome capture; optional Zapier YouTube upload via
public temp file hosts. ~11 MB, mostly style-sheet PNGs, fonts and
vendored three.js copies.

## Licence
No licence file for the skill itself. README says code/stories/drawings
are "original and free to use in your videos" — that is not a
redistribution licence, so no code, text, styles or assets were copied.
Only general craft ideas were rebuilt originally. (Three.js MIT and
Inter OFL inside are fine but OpenAnimate already has both routes.)

## Kya liya (original implementation)
- Six faceless niches with beat structures + topic auto-pick
  (`scripts/lib/faceless.mjs`, CLI `scripts/faceless.mjs`).
- Script discipline in scaffold guidance: flowing spoken sentences,
  one scene = one 1.5–3.5 s cut, hook → escalation → myth/surprise →
  twist → loop ending, numbers as spoken, facts checked + sources.
- `audit`: placeholder/long-cut/fast-cut detection, missing-sources
  warning for factual formats, loop-ending check, word/time estimate.
- Frame-QA checklist (one visual mode per shot, cause before effect,
  prop continuity, caption-zone collisions, reveals on their word).
- Publish pack: title/caption/hashtags/cover scene/share-copy note.

## Kya reject kiya aur kyun
- Copying their styles/code/examples: no redistribution licence, and
  OpenAnimate rule is original only. "Zack D. Films-like" imitation
  naming also rejected.
- Zapier + public temp-host upload: puts the user's video on public
  hosts; OpenAnimate already has opt-in official YouTube upload with
  confirm-before-publish. Temp-host route not added.
- Vendored three.js/fonts/PNG sheets: duplicates, bloats install
  (the v5.0.1 trim lesson).
- Their voice/words/estimate scripts: OpenAnimate already has Kokoro
  + Ears word timing + signature voices, Urdu/Hindi included; theirs
  is English-only.
- True-crime sensational framing: mystery format kept factual with
  sources required by audit warning.

## Tests
demo/faceless/verify.mjs 10/10; audit on proof plan ok, 0 warnings;
doctor faceless line; proof video rendered from demo/faceless/plan.json.
