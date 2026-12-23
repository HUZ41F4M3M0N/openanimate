# OpenAnimate World 3D — realistic detailed overview video (2026-12-23)

Local only, nothing committed/pushed/published. Voice/expression local work preserved.

## Deliverable
- `world-3d-overview.mp4` — **109.0s (1m49s), 1080×1920 vertical, 10fps, h264+aac, 42 MB**, one seamless file.
- `qa-sheet.png` — frames extracted from the final MP4, eyeballed clean (no cut text, Urdu Nastaliq + Hindi Devanagari captions readable).
- `world-3d-sheet.png` + `stills/` — per-scene stills used for detail iteration before full render.
- `scenes.json` — narration, voice, character IDs per scene.
- `build.mjs` + `scene.js` — reproducible builder (Three.js, headless Chrome/SwiftShader).

## Journey (14 rich scenes)
Earth (rotating, atmosphere rim, clouds, moon, stars) → Countries & Cities →
Towns & Societies → Forests → Cafés → Restaurants → Salons → Clinics →
Offices & Business → Shops & Markets → Houses & Homes →
Parks/Farms/Seas (mountains, lake, boats, farm rows) →
Schools & Libraries (clock tower, flag, swings, court) →
100,000 Characters night-city finale (string lights, fireworks).

## Detail techniques (not plain blocks)
- Interior-mapped windows: every lit window is a little room (lamp glow, sofa,
  curtains, person silhouette); unlit windows have glass reflection streaks.
- Buildings: cornices, roof plant/vents, balconies with railings, AC units,
  drainpipes, doors/steps/planters, signs (HOTEL/OFFICES/MALL/BANK/CAFÉ…),
  distant skyline + clouds, depth fog.
- Interiors: café counter/pastry case/espresso machine/menu board/Poly Haven
  CC0 brick wall; restaurant buffet under heat lamps, red carpet, wall art;
  salon bulb-framed mirrors, chairs, bottle shelves; clinic reception, exam
  bed, privacy curtain, medicine shelves; office glass wall, desks with live
  monitor charts, whiteboard; home fireplace with animated fire, rug, sofas,
  kitchen counter, bookshelf, cat basket.
- Streets: road markings, pavements, lamp posts with glow, varied trees,
  detailed cars driving, market stalls with goods, striped awnings, string lights.
- Lighting: warm key sun + hemisphere fill, soft shadows, ACES tone mapping,
  emissive windows/lamps, additive glow sprites, dust particles, vignette +
  subtle film grain, cinematic camera push-ins/orbits per scene.

## Characters
- **185 distinct humans actually shown** (13/scene, 16 finale), sampled across
  human-0001…human-100000. Walking paths with bob, waving/pointing/celebrating
  poses, contact shadows, depth rows. Narration states the world holds 100,000.

## Audio
- Urdu/Hindi alternating scene by scene (equal importance), Noor/Rayan
  signature voices rotating female/male, native-script captions both.
- Cinematic music ducked under narration, whoosh on transitions,
  loudnorm measured **-16.09 LUFS, TP -1.42**.

## Honest limits
- Characters are 2D art sprites grounded in the 3D world, not 3D rigged
  characters (rigged giraffe .glb is on Huzaifa's Colab, not here); no true
  sitting-on-furniture skeletal poses.
- Detail is procedural/stylised-realistic, not photoreal film-studio quality;
  Earth continents are stylised shapes, not a real map texture.
- Rendered at 600×1067 canvas / half-scale capture, upscaled to 1080×1920
  (software WebGL on this VM; full-res frame render was ~3× slower).
  10fps motion. Full render took ~34 minutes.
- References were inspiration only; nothing copied.

## V2 — best characters, correct positions (2026-12-23, Huzaifa's direction)
- `world-3d-overview-v2.mp4` — **109.0s, 1080×1920, 10fps, h264+aac, 72 MB**.
  v1 kept untouched. Local only, nothing committed/pushed/published.
- `qa-sheet-v2.png` — frames extracted from the final v2 MP4, eyeballed clean.
- `qa-sheet-v2-stills.png` + `stills-v2/` — placement-iteration stills (3 rounds:
  seated/behind-counter visibility, camera distance, chair/sofa occlusion).
- `placements-v2.mjs` — casting + anchor spec; `scene-v2.js`/`build-v2.mjs` builder;
  `scenes-v2.json` — per-scene placements with names/professions/roles.
- **108 distinct humans actually shown** (down from v1's 185): only necessary,
  best-fitting characters, picked by catalog profession/age search
  (`searchHumans`), spread through the 100,000 catalog, no repeats.
  Per scene: Earth 0, City 10, Town 9, Forest 5, Café 8, Restaurant 8,
  Salon 7, Clinic 7, Office 8, Market 11, Home 5, Nature 8, School 10,
  Finale 12. Narration unchanged (it states the world holds 100,000;
  no shown-count was mentioned, so no narration change needed).
- Correct positions everywhere, defined anchors instead of random crowds:
  footpath lanes both directions (city/town/finale), zebra crosswalks
  (new geometry, city/town/finale) with people crossing on the stripes,
  curb waiting, café/restaurant pairs seated at tables + barista/chef
  behind counters + waiter on the carpet, salon customers seated in
  chairs with barbers beside them + waiting sofa, doctor by exam bed +
  nurse at reception + patients seated in waiting chairs, office workers
  seated at desks + presenter at whiteboard + discussion pair, stall
  keepers behind stalls + shoppers in front, grandparents on the family
  sofa + child on rug + cooking at kitchen counter, elders resting on
  park bench + farmers in crop rows + fisher in boat, kids on swings
  (swinging) + bench + walking to school + teacher on court + librarian.
  Contact shadows under everyone; scale by age; no floating/overlap seen
  in QA stills or final frames.
- Sitting is an honest approximation: characters are 2D sprites in the 3D
  world, so seated figures show head+torso above tables/desks/chairs
  (cropped sprite anchored at seat height), not true skeletal sitting.
  Same honest limits as v1 otherwise (stylised-realistic procedural detail,
  half-scale capture upscaled, 10fps).

## V3 — 3D BETTER + film-shot effects (2026-12-24, Huzaifa's direction)
Local only, nothing committed/pushed/published. v1/v2 untouched. Guide and
voice/expression files not edited; proof narration reuses the v2 wavs.
Inspiration list only — every effect below is an original implementation,
no text/prompts/code copied.

- `world-3d-v3-proof.mp4` — **27.5s, 720×1280 vertical, 10fps, h264+aac,
  10.9 MB**: City (footpath lanes + zebra crosswalk) → Café (seated at
  tables, barista behind counter) → Finale (night crosswalk). Rendered
  600×1067 canvas / half-scale capture, upscaled to 720×1280 (SwiftShader
  budget: ~5s/frame measured; a 720-canvas 12fps cut was ~6.7s/frame).
- `before-after-v2-v3.png` — 6 labelled V2/V3 pairs (city, town, café,
  home, nature, finale), same timestamps/placements.
- `qa-sheet-v3-stills.png` + `stills-v3/` — all 14 scenes re-rendered.
- `qa-v3/proof-frames.png` — frames extracted from the final proof MP4.
- `scene-v3.js` / `build-v3.mjs` — forked renderer/builder; placements and
  casting identical to v2 (108 humans, correct anchors unchanged).

### Renderer improvements
- Lighting rig: hemisphere lowered, stronger warm key, cool rim/back light,
  warm ground bounce; gradient sky dome with sun glow; nearer fog.
- Grounding: person-shaped cast-shadow silhouettes stretched away from the
  key light + soft contact blobs under characters, trees, cars, stalls,
  tables, sofas, desks, benches, houses, buildings; raised curbs; worn
  crosswalk paint; wall-base AO gradients + wainscot rails indoors.
- Materials/depth: bump from procedural textures; darker side facades
  (v2 stretched the front facade on every side); lit-window emissive maps;
  recessed windows with blinds, sill shadows/plants, varied warm colour;
  faceted multi-tone tree canopies with branches; noise-displaced,
  vertex-coloured mountains (snow/rock/grass) replacing plain cones;
  clearcoat car paint + plates/bumpers; subtle camera sway.

### 17 film-shot effects — applied / approximated / not done
Applied: soft shadows (VSM blur + contact blobs), clouds (procedural puff
sprites, drifting), haze (fog + 2 layered haze planes), leaf cards
(alpha-tested merged cards on every tree/plant), weathering (procedural
streaks/stains/cracks/rust on facades, walls, roads, pavement, awnings),
pollen/dust motes (drifting points, outdoors + interiors), film grade
(warm/teal overlay + encode eq), film grain (animated overlay).
Approximated: bloom + halation (layered additive halos on lamps, windows,
bulbs, fire, character rim), lens flare (subtle discs + anamorphic streak,
day exteriors), depth of field (foreground bokeh overlay + vignette +
haze; no true focal-plane blur), real glass (clearcoat/IOR physical
material + reflection streaks; no transmission/refraction pass),
translucency (emissive backlit foliage, curtains, awnings, character
halos), displacement (geometric: mountains, terrain patches, displaced
rocks + bump maps; no displacement mapping), scattering (haze layers,
window light shafts, Earth atmosphere rim; no volumetrics).
Not done: radial blur (would smear captions and cost a post pass the
SwiftShader budget does not have; vignette/bokeh give the edge falloff).

### Honest limits / score
- Still stylised, not photoreal: characters remain 2D chibi sprites
  (grounded/tinted/haloed, not 3D rigged), sitting is the cropped-torso
  approximation, Earth continents are stylised, town skyline towers still
  sit behind the houses, finale string-light halos read slightly confetti.
- 10fps, half-scale capture upscaled; full 14-scene v3 video not rendered
  (proof subset only, by design).
- Honest 3D score: **6.5/10** (was 5/10) — depth, grounding, atmosphere
  and film feel clearly up; character realism and true photoreal detail
  are the ceiling.
