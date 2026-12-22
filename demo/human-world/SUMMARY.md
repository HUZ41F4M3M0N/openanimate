# OpenAnimate World — Step 3: 100,000 human characters

Local only. Nothing published; GitHub untouched. Existing 1,081
characters unchanged; humans appended, total cast 101,081.

## System
- `scripts/lib/human-world.mjs` — deterministic catalog generated in
  code on demand (no large JSON shipped; install stays light).
  Same ID (`human-0001`…`human-100000`) = same person forever.
- **Steps 1–2 frozen:** human-0001…human-10000 names, traits and
  renders are hash-verified unchanged. Slim hash
  `8dbf1db205c71d3fc1e66da0d745893c0be8fd93c44301f6680ed52371df9318`,
  render hash
  `986177cb75809ee8f2e84dd2f423c618a312a8b2c6c98e49104bdc9571b75fb3`
  (captured before Step 3 work, matched after).
- Step 3 cast (human-10001…human-100000) uses further widened pools,
  all visible in the renderer: hair (curtain, twinbraids, halfup,
  mullet, fade, quiff), outfits (denim, cardigan, tunic, jumpsuit,
  sweatshirt, gown, raincoat, waistcoat, sherwani), accessories
  (hat, beret, tie, bowtie, hairclip, armband), patterns (zigzag,
  waves, stars, hearts), bottom styles (trousers/jeans/shorts/skirt/
  leggings/joggers), shoe styles (sneakers/boots/sandals/loafers/
  heels), diamond face, sparkle eyes, thin/angled brows, pointed/
  flat nose, soulpatch/chinstrap, cateye/aviator glasses, dimples,
  mole, lashes, emblems (crown/music/paw), and 24 more professions
  with props (barber/scissors, gamer/controller, astronaut/helmet,
  vet/paw, fisher/fish, carpenter/hammer, painter/brush, …).
  Three-part names keep 100,000 names unique.
- Balance: styles flat-journey 33,334 / big-eye 33,333 / dark-story
  33,333; ages child 15,000 / young 30,000 / adult 40,000 / elder
  15,000; female 50,068 / male 49,932. 100,000 unique names +
  100,000 unique trait combos (JSON-verified independently).
- Search: lazily built inverted index over name parts + trait values
  (first trait search pays the one-time index build; after that,
  exact multi-term searches run in ~1 ms over 100,000 rows).
  Partial terms fall back to lazily built haystacks.
- Every human supports 7 poses × 5 expressions × lip-sync visemes,
  blink + bob, duo scenes. Use any id as scene `"character"`.
- CLI `scripts/humans.mjs count|list|search "<traits>"|get <id|name>|export`.
- MCP category `human-characters` (trait search uses the index).
- Doctor line: Human World counts + uniqueness + frozen first 10,000.

## Proof
- `humans-100-sheet.png` — 100 representative humans (every 1000th).
- `humans-showcase-sheet.png` — 12 named cast members incl. Step 3 ids
  up to human-100000 (Dana Nimra Wadhwa).
- `catalog-summary.json` — counts only; full catalog on demand via
  `node scripts/humans.mjs export <file>`.
- `humans-proof-step3.mp4` — Urdu/Hindi/English/duo speaking scenes
  (`plan-step3.json`).
- Verify `demo/human-world/verify.mjs` — 31/31 (incl. frozen hashes,
  every Step 3 trait value present + renders clean).

## Honest limits
- Parametric system, not 100,000 hand-drawn characters: combinations
  are unique, but at this count some characters will look like
  cousins — widened pools reduce, not remove, similarity.
- Cartoon humans, not photorealistic; quality is clean flat/big-eye
  vector, below a hand-animated studio short.
- Names are invented combinations; check before using as a real
  person's identity.
- Install files stay light (catalog is code), but runtime is not:
  generating 100,000 humans adds roughly 2 seconds of startup and a
  few hundred MB of heap in processes that import the character
  catalog. First trait search also pays a one-time index build.
