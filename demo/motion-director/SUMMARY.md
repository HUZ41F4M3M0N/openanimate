# Motion Director — proof summary

Built 2026-12-22, local only (nothing committed/pushed/published).
Original implementation of general animation craft with our own
values; the reference zip Huzaifa shared had no licence, so none of
its text, snippets or numbers were copied or redistributed. The bar
he set: as good as or better than that zip, never worse.

## What exists now

- `scripts/lib/motion-director.mjs` — core: 7 easing tokens +
  substepped springs, follow-through chains (ordered lags),
  follow-the-leader trail chains, anticipation, arcs, one-key-light
  shadow maths (soft, tinted, height-aware), parallax layers
  (bg 0.82x / mid 0.94x / subject 1x / fg 1.45x blurred),
  stressed-word detection, shot-plan builder (movement | light |
  camera | sound per beat), cue sheet (`word:n` SFX cues the mixer
  resolves from real TTS timings + mix targets), audit (score /100),
  delivery checklist + busiest frames, renderer samples.
- `scripts/motion-director.mjs` — CLI `plan|audit|cues|checklist`.
- Renderer: `"director": true` (plan or scene) renders anticipation
  crouch, arc travel, landing squash, follow-through ribbon lagging
  the leader, key-light-consistent soft shadow, parallax
  background/foreground, slow push-in, idle breathing. Samples are
  precomputed in Node and interpolated by the page, so tested maths
  is rendered maths. `"mode":"flat"` renders the deliberate before.
  Old plans without `director` render exactly as before.
- MCP `openanimate_motion_director` (plan/audit/cues/checklist);
  tool count 22 → 23 everywhere. Doctor line green.
- README + SKILL.md section 4f, mcp/README row.

## Where it goes past a paper checklist

- Shot plans and cue sheets are built from the actual plan and
  narration; beats land on stressed spoken words, and cues plug
  into the existing SFX mixer (`word:n`).
- The audit runs on the plan JSON and catches seeded violations
  (linear organic, two camera moves, shadow vs key light, bright
  background, no stagger/anticipation/follow-through/cue, locked
  camera, no parallax, undirected scenes).
- Loudness targets tie into the measured pipeline: narration is
  loudnorm-analysed and mastered toward -16 LUFS in
  `lib/audio-fx.mjs`; cue-sheet numbers are mix guidance.
- Springs are substepped, so a slow frame cannot explode them.

## Proof

- `motion-proof.mp4` — 23.6s, 1080x1920, h264+aac, QA passed.
  Scene 1 BEFORE: same jump, flat mode (linear, hard black shadow,
  locked frame, silent). Scene 2 AFTER: directed jump (crouch,
  arc, ribbon follow-through, soft tinted shadow, whoosh on the
  stressed word, landing thud + squash). Scene 3 glide-in with
  push-in + parallax. Scene 4 pop on stressed words.
- `motion-sheet.png` — eyeballed frames (before / crouch /
  mid-jump / landing / glide / pop). First render cut the
  character at the right edge; fixed the arc and re-rendered.
- `verify.mjs` — 51/51: easings, spring stability, lag order,
  trail chain, light/shadow, parallax, stressed words, shot plan,
  cue sheet, every seeded audit violation, checklist, samples
  (crouch/arc/squash/parallax/flat-linear), HTML embedding, old
  plans untouched, frozen first-10,000 human slim + render hashes.

## Honest limits

- Audit is heuristic over declared plan fields; it cannot see
  pixels. Pair with Eyes QA on the busiest frames.
- Renderer effects are stylised 2D (ribbon/shadow/parallax
  overlays on the character stage), not physics or cloth sim.
- Follow-through currently animates an attached ribbon + shadow;
  hair/cloth inside character SVGs do not lag separately yet.
- Cue-sheet loudness numbers are guidance; only narration
  loudness is measured/mastered by the pipeline.
- Camera push-in scales subject + background layers; headline
  text stays put for readability.
