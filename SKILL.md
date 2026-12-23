---
name: openanimate
description: Make a finished vertical animated video (MP4, 1080x1920) from a topic or story — script, voiceover, animation, captions, render — 100% free and local. Use when the user asks to create/make/generate an animated video, animation reel/short, explainer video, story short, cartoon video, or says "animate this", "turn this into a video/reel/short".
license: MIT
compatibility: Requires Node.js 20+, FFmpeg, and internet on first run (downloads free voice model + headless Chrome). Works in Claude Code, Antigravity, Codex, Cursor and other Agent Skills tools.
metadata:
  version: "7.0.0"
  author: OpenAnimate contributors
---

> Demo media note: old demo videos/sheets/samplers are not shipped (v7.0.0, keeps install light); demo scripts/plans/verifies remain and regenerate them locally.
>
> Human-readable guide: `OpenAnimate-Guide-v7.pdf` in this folder (beginner setup, all libraries, MCP configs).

# OpenAnimate — free animation videos from a topic

You turn the user's topic/story into a finished vertical MP4 using the
deterministic scripts in this skill folder. You write the script (as JSON);
the scripts do voiceover, timing, animation render and QA. Never promise
virality or income — promise a working MP4.

## Golden rules

1. **Original only.** Never use existing characters, mascots, logos,
   celebrity likeness, copyrighted music/lyrics, or another creator's
   script/style. Use one of the 1,081 built-in original characters
   (default: Pip, OpenAnimate's own mascot).
2. **Free and local.** No paid APIs, no sign-ups, no API keys. If a step
   asks for payment or a key, stop and tell the user.
3. **Check frames before final render.** Always render stills first, look
   at them, fix cut-off text/overlap, then render the full video.
4. **Stay in the project folder.** Write outputs to `./openanimate-out/`
   in the user's project (or a folder they name). Never overwrite files
   outside it.

## Step 0 — one-time setup (first use only)

From this skill folder:

```bash
npm install        # HyperFrames, Kokoro voice, headless Chrome
node scripts/doctor.mjs
```

`doctor` checks Node, FFmpeg, Chrome and the voice model, and prints exact
fix commands for anything missing. First voice synthesis downloads the free
Kokoro model (~90–330 MB depending on precision) from Hugging Face.

Requirements: Node.js 20+, FFmpeg on PATH, ~1.5 GB free disk, any modern
CPU (no GPU needed). Rendering a 45s video takes minutes on a normal
laptop — tell the user before starting.

## Step 1 — write the plan JSON

Ask the user only what you cannot decide: topic/story, style, length,
language. Defaults: style `explainer`, length ~40s, English.

Two styles:

- **explainer** — clean indigo stage, big headlines, numbered sections,
  character presenting. Best for listicles, tips, product/tool explainers.
- **story** — character in flat illustrated scenes with bold word-by-word
  captions. Best for short stories and fables.

Length presets (narration words ≈ seconds × 2.4):
30s ≈ 72 words · 45s ≈ 108 words · 60s ≈ 144 words.

Structure every video: **hook in scene 1** (big claim + number, spoken and
on screen) → numbered scenes / story beats → **one CTA** at the end
(comment a keyword, follow for part 2, or a choice). One idea per video.
Short sentences. Scene = 1–2 sentences of narration.

Plan format (see `examples/` for complete files):

```json
{
  "title": "Why code animation wins",
  "template": "explainer",
  "character": "pip",
  "background": "galaxy",
  "theme": "midnight-gold",
  "style": "comic-ink",
  "brand": "OpenAnimate",
  "voice": "af_heart",
  "scenes": [
    {
      "label": "The hook",
      "headline": "Animation without *cameras*",
      "sub": "One topic in. One finished video out.",
      "narration": "This whole video was made by code. No camera, no editor, no budget.",
      "pose": "wave",
      "expression": "grin"
    },
    {
      "label": "Step 1",
      "headline": "Write the *script*",
      "items": ["Hook first", "Numbered scenes", "One clear ending"],
      "narration": "Step one, write a short script. Hook first, numbered scenes, one clear ending.",
      "pose": "point",
      "expression": "smile"
    }
  ]
}
```

Scene fields:
- `narration` (required): exact words the voice speaks.
- explainer: `label` (pill text), `headline` (wrap accent words in
  `*stars*`), optional `sub`, `items[]` checklist, `card.lines[]`,
  `stat {value,label}`, `cta` button text on the final scene.
- story: `sky` (`dawn|day|dusk|night`), `props[]`
  (`{kind: tree|house|star|cloud|signpost|rocket, x, bottom, w}`),
  `pipX` (character x position, px).
- both: `pose` (`idle|wave|point|celebrate|think|surprised|walk`),
  `expression` (`smile|grin|wow|think|happy-eyes`), optional
  `character`, `background`, `design`, `theme` and `style` (drawing
  look) per scene (override the plan-level values);
  optional
  `character2` for duo designs, optional `animation` /
  `animations` (see Animations below), optional `voice`,
  `voiceCharacter`, `voiceCharacter2`, `tone`, `tone2`, `controls`,
  `controls2`, `accent`, `accent2`, `language`, `language2`,
  `voiceGender`, direct control numbers (`volume`, `speed`, `pitch`,
  `pause`, `bass`, `treble`, `brightness`, `echo`, `reverb` and the
  `*Adjust`/`volumeDb` variants) and `speaker`
  (`character|character2`) per scene; plan-level `voice`,
  `voiceCharacter`, `voiceCast`, `tone`, `controls`, `accent`,
  `language`, `voiceGender` and the same direct control numbers
  (see Voice characters, Tones, Volumes/Controls, Accents and
  Languages below).

## Templates (start here when the user names a format)

1,148 ready-made video recipes in 41 families × 28 moods: story/kahani,
listicle, explainer, ads-product, news, motivational, educational,
comedy, horror, romantic, sports, business, urdu-kahani,
urdu-motivational, reminder (calm reflective design, general human
themes only), kids, quiz, facts, comparison, before-after, biography,
history, science, tech-review, finance-tips, health-tips (general
wellness only, no medical claims), travel, food, gaming, movie-review,
book-summary, quote, riddle, dialogue-duo, interview, tutorial-howto,
myth-busting, countdown, ranking, timeline, case-study. Signature ids
are the plain family names (`urdu-kahani`, `listicle`, `ads-product`,
`motivational`, `news`, `kids`, `quiz`, …; story/explainer signatures
are `story-classic` / `explainer-classic` because the plain words mean
layout), moods append a suffix (`urdu-kahani-bold`, `listicle-neon`).

A template = character + character2 + background + design + theme +
style + per-scene animations/poses/expressions/caption style + voice
character + tone + controls + accent + language + scene structure
(hook → … → CTA) + duration target (30/45/60s) + narration guidance
(hook formula, words per scene). Templates are recipes composed from
the registries below — not hand-drawn designs — and you still write
the narration.

Use it three ways:

```bash
node scripts/list.mjs templates [family]                 # browse
node scripts/template.mjs urdu-kahani --topic "ایک چھوٹی چڑیا" --out plan.json
node scripts/make.mjs plan.json --template listicle      # or "template" in the plan
```

The scaffold plan carries `_guidance` (structure, hook formula, words
per scene) and `[placeholder]` narration per scene role — replace
every placeholder with real script before rendering. Urdu templates
default to Urdu language/accent/voice characters with RTL captions;
write narration in Urdu script, or Roman Urdu/Roman Hindi and convert first with `node scripts/roman-hindustani.mjs [--lang ur|hi] "..."` (generate message route converts automatically). Precedence:
**scene field > plan field > template default**, and CLI `--template`
beats the plan's `template`. Legacy `"template": "explainer"|"story"`
still means layout only. Any template default can be overridden per
plan/scene, so the same template never has to look identical twice.

## Reels Designs (short-form design layer)

1,120 original design recipes in 20 families × 56 variants: hook-heavy,
listicle-viral, story-reel, facts-reel, quiz-reel, motivational-reel,
comedy-reel, horror-reel, educational-reel, ads-reel, news-reel,
urdu-reel, kids-reel, sports-reel, business-reel, comparison-reel,
countdown-reel, quote-reel, tutorial-reel, dialogue-reel. Signature ids
are the plain family names; variants append a suffix
(`urdu-reel-bold`, `listicle-viral-neon`).

A reels design layers over a template (or a plain plan) and renders:
a hook title card on scene 1 (big-title, question, number-list, myth,
before-after, warning, secret, ranking, confession, challenge,
result-first, story-open), word-timed captions in the preset style
(karaoke-highlight, pop-word, bold-center, bottom-bar, typewriter,
bounce, outline, shadow-box, sticker, minimal-lower), a layout
(full-character, split-top-bottom, character-corner, text-hero,
comparison-split with BEFORE/AFTER labels, list-reveal, quote-center,
dialogue-split), a progress indicator (bar, segments, dots, numbers,
ring, none), number badges on list/facts/quiz/countdown families, a
CTA end card in the last scene (follow, comment-keyword, save, share,
part-2, loop, question), safe-zone padding
(universal/tiktok/reels/shorts) keeping captions/hook/CTA away from
common platform UI areas, and deterministic punch-in beats.

```bash
node scripts/list.mjs reels-designs [family]            # browse
node scripts/make.mjs plan.json --reels-design listicle-viral
node scripts/template.mjs urdu-kahani --topic "ایک چھوٹی چڑیا" --reels-design urdu-reel --out plan.json
```

Or set `"reelsDesign": "urdu-reel"` in the plan. Precedence:
**scene field > plan field > reels design > template default**; CLI
`--reels-design` beats the plan value. Explicit overrides:
`hookText`, `hookStyle`, `captionStyle`, `reelsLayout`,
`progressStyle`, `ctaStyle`, `ctaText`, `ctaKeyword` (comment-keyword
CTA text), `safeZone` — plan-level, plus per-scene `captionStyle`,
`reelsLayout`, `hookStyle`. Write `hookText` short enough to read
muted in two seconds; the CTA card shows in the final seconds, so the
last scene's narration should say the same ask. Urdu reels: narration
in Urdu script, captions stay RTL inside the safe zone.

Honest limits: presets are recipes composed from the registries, not
1,120 hand-drawn designs. They do not guarantee views, reach or any
algorithm result — never promise virality. Safe zones are conservative
design approximations, not official platform specifications; platform
interfaces change. Caption word timing inside a sentence is
interpolated as elsewhere.

## Characters

1,081 original built-in characters. Set `"character": "<id>"` at plan level
(or per scene). Default is `pip`. Every character supports all poses and
expressions above. Unknown ids fail validation with a pointer to the list
command (the full list is too long to print in an error).

List ids programmatically — never guess an id:

```
node scripts/list.mjs                     # counts for every category
node scripts/list.mjs characters          # all character ids + names + families
node scripts/list.mjs characters animal   # one family only
```

Families (count): animal (222), profession (154), kawaii food (137),
fantasy (98), blocky avatars (80), people (70), object (55), nature (54),
mascot (47), seasonal (31), monster (30), vehicle (29), robot (28),
sport (22), instrument (16), trending styles (6), unique (2).

How they are built, honestly: 116 are the hand-built core cast (Pip and
friends — mascots, animals, kawaii food, trending styles, blocky avatars,
professions, fantasy, nature, objects; ids like `pip`, `draco`, `chef`,
`boba`, `kub`). The other 965 are parametric generated families: each is a
distinct combination of species/object features, body shape, pattern,
accessory, emblem and palette (people: skin + hair + outfit + accessory) —
not pure recolors, but siblings share a drawing system, so they are
stylized mascots rather than 965 individually hand-drawn illustrations.
Generated ids are descriptive (`animal-red-panda-scout`, `job-nurse-akosua`,
`food-…`, `mascot-…`, `monster-…`, `robot-…`, `nature-…`, `vehicle-…`,
`sport-…`, `seasonal-…`, `person-…`, `blocky-…`).

Match character to topic (food video → kawaii family, gaming → `kub`/`pix`
or blocky, kids story → animal family, business → profession family).
Ask the user if they have a preference; otherwise pick one and tell them.
Contact sheets: regenerable with demo scripts (not shipped, keeps install light).
(64 per sheet) and `characters-poses.png`
(regenerate with `node demo/characters/make-sheets.mjs`).

## Lip sync

On by default: the speaking character's mouth moves with the
narration. 7 viseme shapes (rest, slight, open, wide, round "O",
teeth, teeth-on-lip for F/V) are driven by the generated audio's
real energy (pauses and scene pads = closed mouth, in every
language) plus the letter being spoken at that moment (Latin,
Urdu/Arabic script, Devanagari and kana are mapped; other scripts
fall back to energy-only shapes, so the mouth still follows the
voice). Expressions still show: rest uses the expression mouth, and
wow/think/grin tint the speaking shapes. In duo scenes
(`"speaker": "character2"`) only the speaker's mouth moves; the
listener keeps the expression mouth.

Opt out per plan or per scene with `"lipSync": false` (scene beats
plan), or on the CLI: `--no-lip-sync` / `--lip-sync`. MCP
`openanimate_create_video` accepts `lipSync` too.

Beak/bill/snout/frog/lips/fang characters (owl, penguin, duck,
chick, phoenix, frog, pig, cow, hippo, unicorn, dino, dragon,
shark and all generated beak/bill/snout/frog/lips/fangs families)
animate from the same track: the lower beak/bill/jaw separates
around its hinge by viseme — slight small gap, open gap, wide
biggest gap with tongue, round narrow tip-gap, teeth/F-V small
chatter — and closes to the expression beak/snout in pauses.
Expressions tint the gap (wow wider, think smaller).

Honest limits: cartoon lip sync, not phoneme-perfect — Kokoro shapes
follow measured phoneme durations (Mouth section), others energy +
letters/estimates, held ≥100 ms to avoid flicker. Front-view
jaw separation, not true 3D beak articulation.
Sheets + English/Urdu/duo test videos: `demo/lip-sync/` and
`demo/beak-lip-sync/` (verify: `node demo/lip-sync/verify.mjs` and
`node demo/beak-lip-sync/verify.mjs`).

## Background music + sound effects

Original code-synthesized audio, rendered on demand and cached
(`~/.cache/openanimate/audio/`): **1,040 music loops** (16 moods:
happy, calm, motivational, horror, romantic, kids, news, ads,
storybook, epic, funny, urdu-kahani, corporate, lofi, cinematic,
mystery; signatures `happy-pop`, `calm-piano`, `motivational-rise`,
`horror-dark`, `romantic-strings`, `kids-bounce`, `news-pulse`,
`ads-bright`, `storybook-warm`, `epic-trailer`, `funny-bounce`,
`urdu-kahani`, `corporate-clean`, `lofi-chill`, `cinematic-wide`,
`mystery-night`) and **1,188 SFX** (44 types: whoosh, pop, ding,
success, error, click, swipe, boom, sparkle, drumroll, applause,
heartbeat, thunder, rain, birds, coin, notification, riser, fall,
boing, splash, wind, chime, bell, alarm, camera, typing, page, zip,
thud, squeak, whistle, magic, powerup, gameover, beep, clap, snap,
tick, swoosh-down, laser, bounce, pluck, glitch). No samples, no
copyrighted tracks — safe to publish anywhere. Browse:
`node scripts/list.mjs music [family]`, `node scripts/list.mjs sfx
[family]`; MCP categories `music`/`sfx` work with search/get too.

Template plans already carry a fitting default track (horror →
`horror-dark`, urdu-kahani → `urdu-kahani`, listicle → `happy-pop`,
…). Plan fields: `"music": "<id>" | false`, `"musicVolume": 0-100`
(default 22, scene value wins for that scene), `"sfxVolume": 0-100`
(default 80). Scene `"music"` overrides for the whole video; scene
`"music": false` disables. The loop is seamless, faded in/out, and
sidechain-ducked under narration (dips while speaking, rises in
pauses); final mix limited to ≤ −1 dBFS.

Scene SFX cues: `"sfx": [{"id": "ding", "at": "word:3", "volume":
90}]` — `at` is `"start"`, `"end"`, seconds into the scene, or
`"word:n"` (start of the n-th spoken word, 1-based). Template/reels
plans get default cues (hook whoosh, badge pop per middle scene, CTA
ding); opt out with plan `"sfx": false`, or scene `"sfx": false` for
one scene. CLI: `--music <id>`, `--no-music`, `--music-volume`,
`--sfx-volume`, `--no-sfx`. MCP `openanimate_create_video` accepts
`music`, `musicVolume`, `sfxVolume`, `sfx: false`.

Honest limits: synthesized loops/effects, not studio recordings or
real songs — applause/birds/rain are impressions. Variants beyond
the signatures are parametric (key/tempo/instrumentation/intensity;
pitch/duration/intensity), labelled as generated presets. Sheet,
samplers, test videos: `demo/music-sfx/` (verify:
`node demo/music-sfx/verify.mjs`).

## Real photos + video clips

Any scene can carry real media (plan fields = defaults for every
scene, scene wins; CLI `--photo` / `--video` / `--media-layout`):

```json
{ "narration": "...", "photo": "assets/sunrise.jpg",
  "mediaLayout": "ken-burns-story" }
{ "narration": "...", "photos": ["a.jpg", "b.jpg", "c.jpg"],
  "mediaLayout": "slideshow-fade", "mediaTransition": "fade" }
{ "narration": "...", "video": "clip.mp4", "mediaLayout": "video-background",
  "mediaStart": 2, "mediaEnd": 9, "mediaLoop": true, "mediaSpeed": 1,
  "mediaAudio": "keep", "mediaVolume": 60 }
```

**800 media-layout presets** — placement (background,
background-clean, full-caption, card, polaroid, circle, arch,
inset, split-top, split-bottom) x motion (none, zoom-in/out,
pan-left/right/up/down, zoom-pan-left/right, drift) x frame
(none, rounded, border, shadow, ring, glass, neon, double),
honestly labelled parametric presets. Signatures:
`photo-background`, `ken-burns-story`, `video-background`,
`photo-clean`, `caption-photo`, `photo-card`, `video-card`,
`polaroid-photo`, `circle-photo`, `arch-photo`, `photo-inset`,
`split-character-photo`, `split-photo-caption`, `slideshow-fade`.
Browse: `node scripts/list.mjs media-layouts [family]`; MCP
category `media-layouts`, and `openanimate_create_video` accepts
`mediaLayout` / `photo` / `video`.

Direct fields override the preset: `mediaPlacement`, `mediaFit`
(cover/contain/fill), `mediaPosition` (CSS object-position),
`mediaMotion`, `mediaMotionAmount` 0-100, `mediaFrame`,
`mediaOverlay` (none/dark/gradient/light) + `mediaOverlayOpacity`,
`mediaTransition` (none/fade/slide/zoom, slideshow),
`mediaSlideSeconds`, `mediaCharacter` (show/hide presenter),
`mediaCaption` (polaroid/card strip text), `mediaStart` /
`mediaEnd` (clip trim seconds), `mediaLoop`, `mediaSpeed`
0.25-4, `mediaAudio` (mute default / keep), `mediaVolume` 0-100,
`mediaDuck` (default true — clip audio sidechain-ducks under
narration like music).

Sources: local files (jpg/png/webp; mp4/webm/mov and anything
ffmpeg reads) resolved relative to the plan file, or http(s)
URLs downloaded once into `~/.cache/openanimate/media`
(200 MB cap, ffprobe-validated). Missing/corrupt media fails
with a clear scene error — never a silent broken render. Photos
normalize to JPEG; clips transcode to all-intra MP4 in the work
dir so per-frame seeking is fast and deterministic. Character,
lip sync, captions, reels overlays/safe zones and music keep
working over media.

Honest limits: you are responsible for the rights to media you
use. Large/long clips render slower (per-frame seek). Card /
polaroid / circle / arch layouts sit above the presenter —
keep headline/sub short there. Demo (synthetic locally-generated
media, sheet, plans, verify): `demo/media-clips/`.

## Backgrounds

1,050 original built-in backgrounds — 267 hand-built core scenes plus 783
parametric generated families. Set `"background": "<id>"` at plan level
(or per scene to change scene by scene). No background = the default deep
indigo stage (explainer) or sky scene (story), exactly as before. Every
background is a code-drawn SVG scene with gentle deterministic motion
(twinkling stars, drifting clouds, traffic, rain, waves) and a soft bottom
shade + vignette so the character, headlines and captions stay readable;
explainer scenes also get a light scrim behind the text. Unknown ids fail
validation with a pointer to the list command. Generic sign text only
(CAFE, MALL, PETROL) — no brand names, logos or real place names; towns
and countries are generic archetypes (old town, harbour village, desert
oasis town). Generated backgrounds are distinct combinations of scene
form + layout/feature + props/sign/icon + time-of-day/weather + palette
family — sibling variants differ in at least two visible axes, never a
palette swap alone — but siblings share parametric builders (e.g. 48 shop
types x 3 layouts/times, interiors by room), so compositions repeat
within a family. Family totals: space 92, places 110, roads 70,
buildings 90, business 300, home 110, nature 130, events 70, abstract 78.
List ids programmatically — never guess an id:

```
node scripts/list.mjs backgrounds          # all background ids + names + families
node scripts/list.mjs backgrounds nature   # one family only
```

Core ids by family (generated ids follow the same naming, e.g.
`corner-cafe`, `harbour-town-at-dusk`, `misty-pine-lake`):

- space core (28 of 92): `galaxy` `nebula` `starfield` `planet-red` `planet-ring` `planet-blue` `earth-space` `moon-surface` `sun-solar` `space-station` `black-hole` `asteroids` `alien-planet` `rocket-launch` `comet` `aurora` `solar-eclipse` `mars-colony` `moon-base` `observatory` `satellite` `wormhole` `constellation` `ufo` `supernova` `milky-way` `earth-sunrise` `star-nursery`
- places core (28 of 110): `city-day` `city-night` `village` `town` `society` `suburb-street` `countryside` `landmark-tower` `mountain-town` `coastal-city` `island` `harbour` `fishing-village` `hill-station` `canyon` `savanna` `rice-fields` `old-town` `downtown` `industrial-zone` `university-campus` `airport-terminal` `train-station` `metro-station` `seaport` `ski-resort` `desert-town` `lakeside-village`
- roads core (15 of 70): `highway` `street-lamps` `crossroads` `bridge` `railway` `airport` `bus-stop` `parking-lot` `toll-plaza` `roundabout` `tunnel` `flyover` `mountain-road` `coastal-road` `forest-road`
- buildings core (27 of 90): `skyscrapers` `mall-outside` `mall-inside` `office-tower` `school` `hospital` `mosque` `church` `temple` `stadium` `castle` `lighthouse` `construction` `clock-tower` `windmill` `greenhouse` `museum` `art-gallery` `theatre` `concert-hall` `courthouse` `city-hall` `power-plant` `dam` `solar-farm` `wind-farm` `aquarium`
- business core (84 of 300): `petrol-pump` `grocery-shop` `clothing-shop` `electronics-shop` `jewellery-shop` `bakery` `pharmacy` `barber-shop` `cafe` `restaurant` `salon` `gym` `garage` `hotel` `bank` `bazaar` `food-truck` `icecream-shop` `bookstore` `toy-shop` `flower-shop` `pet-shop` `clinic` `dentist` `vet-clinic` `optician` `mobile-shop` `computer-shop` `furniture-shop` `hardware-shop` `paint-shop` `bike-shop` `tyre-shop` `car-wash` `laundry` `tailor` `cosmetics-shop` `gift-shop` `stationery-shop` `sports-shop` `shoe-shop` `watch-shop` `supermarket` `photo-studio` `music-shop` `tuition-centre` `real-estate` `travel-agency` `courier-office` `post-office` `dhaba` `tea-stall` `juice-shop` `sweets-shop` `meat-shop` `vegetable-market` `fish-market` `night-market` `street-food` `rooftop-cafe` `car-showroom` `warehouse` `factory` `wedding-hall` `cinema` `arcade` `bowling-alley` `swimming-pool` `spa` `yoga-studio` `dance-studio` `police-station` `fire-station` `cafe-inside` `salon-inside` `bakery-inside` `restaurant-inside` `coworking-space` `printing-shop` `mobile-repair` `driving-school` `food-court` `plumbing-shop` `electrician-shop`
- home core (28 of 110): `house` `apartment` `living-room` `kitchen` `bedroom` `office-room` `classroom` `library` `kids-room` `bathroom` `dining-room` `study-room` `balcony` `rooftop` `courtyard` `home-garage` `hotel-room` `hospital-ward` `science-lab` `computer-lab` `art-room` `music-room` `play-area` `meeting-room` `waiting-room` `nursery` `dressing-room` `prayer-room`
- nature core (37 of 130): `beach` `forest` `mountains` `desert` `waterfall` `farm` `park` `snow` `rain-city` `sunset-field` `underwater` `lake` `autumn` `jungle` `volcano` `river` `pond` `cliff` `cave` `bamboo-forest` `cherry-blossom` `tulip-field` `sunflower-field` `wheat-field` `orchard` `meadow` `coral-reef` `deep-sea` `iceberg` `thunderstorm` `oasis` `mangrove` `pine-valley` `lavender-field` `misty-hills` `rainbow-valley` `beach-sunset`
- events core (10 of 70): `birthday-party` `wedding-stage` `carnival` `concert-stage` `cricket-ground` `camping` `bonfire` `fireworks` `festival-lights` `amusement-park`
- abstract core (10 of 78): `gradient-waves` `geometric-shapes` `neon-grid` `retro-sun` `chalkboard` `whiteboard` `notebook-page` `comic-halftone` `spotlight-stage` `studio-backdrop`

Match background to topic (space facts → `galaxy`/`earth-space`, business
tips → `cafe`/`office-tower`, kids story → `village`/`forest`). Busy
backgrounds (bazaar, city-night) suit story style; for explainer headlines
prefer calmer ones (starfield, beach, countryside) and check stills.
Contact sheets: `demo/backgrounds/backgrounds-part1.png` … `part30.png`
(36 per sheet) plus `backgrounds-all.png` and `backgrounds-compose.png`
(12 generated backgrounds with characters); test video
`demo/backgrounds/backgrounds-1050-test.mp4`
(regenerate sheets with `node demo/backgrounds/make-sheets.mjs`).

## Designs

1,050 original layout designs — how character, headline/text, cards and
captions are arranged on the 1080×1920 stage. Set `"design": "<id>"` at
plan level (or per scene to change layout scene by scene). No design =
the classic look, exactly as before (`classic` names that same look).
Designs compose with any character, background, theme, style, shapes
and animations, in both explainer and story styles; story scenes take
their text from `headline`/`label`. Choosing a design turns
word-by-word captions on in explainer style too (caption placement
adapts per design; generated designs carry a caption zone: bottom, top,
boxed, side or karaoke — captions are never hidden). Duo designs
(`vs-split`, `before-after`, `duo-*`, `this-or-that`, `score-card`, and
generated designs with character placement `duo`) show a second
character: set `"character2": "<id>"` (plan or scene), defaulting to
the main character. Card/frame designs carry the headline themselves
and hide the default headline/checklist; keep headlines short
(≤ 7 words) and items ≤ 4 so panels never overflow. List ids with
`node scripts/list.mjs designs [category]`; unknown ids fail validation
with that pointer. All frames/bubbles/UI are generic — no brand UI
or logos.

Categories (1,050): layout 141, dialogue 82, cards 144, compare 125,
broadcast 81, frames 121, structure 76, business 126, captions 44,
education 45, sports 30, travel 35. The first 125 are hand-built /
hand-variant layouts (`classic`, `speech-bubble`, `quiz-card`,
`vs-split`, `news-ticker`, `phone-frame`, `title-card`, `price-tag`,
`captions-top`, …). The other 925 are generated layout families: each
is a distinct combination of panel kind (114 structures: poster,
podcast, checklist, donut chart, scoreboard, social post, itinerary,
caption bar, …) + character placement (16: centre/left/right/corner/
tiny/peek/duo/big/top…) + text zone (9) + panel shape (38: arch,
ticket, sticky, chalkboard, phone, shield, blob…) + alignment +
caption zone — never a palette swap (colours are themes, drawing
filters are styles). Honestly: siblings share parametric builders, so
compositions repeat within a family; the combination is what differs.
Only the design specs a plan uses are embedded in its HTML.

Vary designs scene by scene (title-card → speech-bubble → quiz-card →
end-card) so a video never looks like one repeated template. Contact
sheets: `demo/designs/designs-part1.png` … `part30.png` (36 per sheet,
same sample scene) plus `designs-compose.png` (generated designs ×
characters/backgrounds/themes) and test video
`demo/designs/designs-1050-test.mp4`
(regenerate sheets with `node demo/designs/make-sheets.mjs`).

## Themes

1,050 original colour/font themes — palette, font mood, gradient style,
panel treatment and caption colours for the whole video. Design = layout,
theme = colours/fonts. Set `"theme": "<id>"` at plan level (or per scene
to change mood scene by scene). No theme = the original
deep-indigo/amber/mint look, unchanged. A theme drives the stage gradient,
headline/sub colours, card/panel colours, accents, brand/counter/progress
bar and caption colours (captions sit on a near-solid themed panel pill so
they stay readable over any background). With a background scene chosen,
the scene stays visible and the theme drives text/cards/captions plus a
subtle tinted scrim. Themes compose with any character, background,
design and style, in both templates. Only the CSS variables of themes a
plan actually uses are embedded in its HTML.

120 hand-built core themes (10 families × 12: dark-premium, light-clean,
bold-viral, pastel-kawaii, nature, retro, business-pro, festive,
cultural-moods, gradient-duotone — e.g. `midnight-gold`, `cotton-candy`,
`hot-pink-pop`, `sage-calm`) plus 930 generated themes. Generated themes
are distinct combinations of mood tier (dark/light/mid) × hue band ×
accent scheme (complementary/analogous/triadic/mono/split) × gradient
style (linear 90–220°, radial, duotone) × panel treatment
(solid/glass/dark/light) × font mood, across 33 families — the 10 core
families expanded to 36 each, plus neon-cyber, earthy-organic,
jewel-tones, monochrome, candy, ocean-sky, sunset-desert,
forest-botanical, metallic, paper-ink, kids-playful, sports-energy,
foodie, travel, tech-ai, wedding-elegant, seasonal, city-night,
fruit-flavour, gemstone, spice, tea-coffee and floral (30 each).
Honestly: generated palettes come from parametric family recipes, so
siblings share a mood — but a Lab colour-distance audit rejects
near-duplicate palettes (every generated theme is at least 14.7 combined
ΔE from the core and earlier generated themes), so the count is not hex
tweaks. List ids with `node scripts/list.mjs themes [family]`; unknown
ids fail validation with that pointer.

Contrast is law, checked programmatically for all 1,050 themes:
headline/sub/panel/caption/button text ≥ 4.5:1 on every gradient stop
and panel (measured mins: ink 4.60, sub 4.51, panel/caption 5.61,
button 4.58), accent words ≥ 3.2:1 as large text (min 3.20). Font moods
(sans, round, serif, elegant, mono, bold) use locally common stacks —
Poppins/Inter fall back to Noto Sans, Georgia to Noto Serif, Courier to
Liberation Mono — no downloads, so font separation depends on installed
fonts.

Match theme to topic/mood (premium offer → `midnight-gold`, kids/kawaii
→ `cotton-candy`, business → `corporate-blue`, viral hook →
`hot-pink-pop`, calm story → `sage-calm`). One theme per video reads
most consistent; per-scene themes suit chapter/mood changes. Contact
sheets: `demo/themes/themes-part1.png` … `part30.png` (36 per sheet,
swatch + sample card) plus `themes-compose.png` (12 generated themes ×
different designs/characters/backgrounds) and test video
`demo/themes/themes-1050-test.mp4` (regenerate sheets with
`node demo/themes/make-sheets.mjs`, verify with
`node demo/themes/verify.mjs`).

## Styles

1,056 original drawing styles — the rendering look over the whole scene:
outlines, texture, shadow and edge treatment. Design = layout,
theme = colours/fonts, style = drawing look. Set `"style": "<id>"`
at plan level (or per scene to change look scene by scene). No style =
the original look, unchanged. A style applies CSS/SVG filters to the
background/props/character (hand-drawn wobble via feTurbulence
displacement, a real SVG pixelate for pixel styles, drop-shadow
outlines), a texture overlay (halftone, scanlines, grain, hatch, grid,
mosaic, weave, checker, confetti, bubbles, marble, sunburst, circuit...),
and card/headline/caption treatments (border, radius, shadow,
text-stroke). Captions always keep a readable pill — texture and
displacement never touch caption text. Styles compose with any
character, background, design and theme, in both templates. Only the
CSS variables of styles a plan actually uses are embedded in its HTML.

110 hand-built core styles (11 families x 10: ink-outline, hand-drawn,
paint, print, pixel-retro, material, glow-glass, photo-film,
poster-graphic, board-blueprint, glossy-cute — e.g. `comic-ink`,
`watercolour`, `8-bit`, `neon-sign`, `blueprint`, `kawaii-glossy`)
plus 946 generated styles, across 31 families — the 11 core families
expanded to 36 each, plus textile-weave, wood-paper-craft,
festival-craft, stationery, comic-manga, vintage-photo, digital-ui,
render-3d, gaming-hud, sports-broadcast, cinematic-grade, minimal-line,
maximalist-collage, stone-metal, nature-texture, food-texture,
candy-sweet, cosmic, underwater and weather (33 each). Generated styles
are distinct combinations of grade preset (saturation/contrast/
brightness/sepia/grey/hue/blur) x texture overlay (kind + scale +
opacity + colour) x ink/border/radius/shadow x headline treatment
(stroke/spacing/case/shadow) x character extra (wobble/rough/pixelate/
sticker/glow), with axis tuples enforced unique. Honestly: like the
core styles, these are CSS/SVG filter approximations, not true redraws —
siblings share parametric family recipes, so a watercolour-family style
is a wash + paper texture + wobble over the flat scene, not a repaint.
List ids with `node scripts/list.mjs styles [family]`; unknown ids fail
validation with that pointer.

Naming note: older plans used `"style": "explainer"|"story"` for
the template — that still works. When a drawing style is set at plan
level, choose the template with `"template": "explainer"|"story"`
(default explainer). `"look": "<id>"` is an accepted alias for the
drawing style at plan level. Per-scene `"style"` is always a drawing
style.

Match style to topic/mood (kids story → `childrens-book` or
`kawaii-glossy`, comic hook → `comic-ink`, retro gaming → `8-bit`,
premium offer → `gold-foil`, tech → `blueprint`, manga energy → a
comic-manga style, cosy craft → textile-weave or wood-paper-craft).
One style per video reads most consistent; per-scene styles suit
chapter/mood changes. Heavy displacement/pixelate styles render slower;
most styles are cheap CSS filters. Contact sheets:
`demo/styles/styles-part1.png` … `part30.png` (36 per sheet, same
sample scene) plus `styles-compose.png` (12 generated styles x designs /
characters / backgrounds / themes) and test video
`demo/styles/styles-1056-test.mp4` (regenerate sheets with
`node demo/styles/make-sheets.mjs`, verify with
`node demo/styles/verify.mjs`).

## Shapes

1,051 original decorative shape elements — 117 core shapes plus 934
generated family shapes (geometry, stars/bursts, organic forms,
arrows/pointers, speech bubbles/labels, frames/masks, lines/patterns,
silhouettes and hundreds of simple flat icon glyphs: nature, animals,
food, tech, transport/home and everyday life) placed in the scene.
List/search ids with `node scripts/list.mjs shapes` (optional family
or search term, e.g. `node scripts/list.mjs shapes icons-food`).
Honest limits: generated shapes are parametric families and simple
flat glyphs, not 934 individually hand-drawn illustrations; frames
and masks sit behind the scene and do not clip the character or
cards. Only shapes actually used are embedded in a plan's HTML. Design = layout, theme = colours/fonts,
style = drawing look, shape = decoration. Set `"shapes": [...]` at
plan level and/or per scene (a per-scene list replaces the plan list;
`"shapes": []` on a scene turns plan shapes off for that scene). No
shapes = original look, unchanged. Shapes render on a layer behind
the character, text and captions, so captions always stay readable;
they take the theme accent colours by default (per-scene themes
recolour them) and drift/pulse gently and deterministically.

Each entry is a shape id string, or an object for control:

```json
"shapes": ["star-burst", "confetti",
  { "id": "heart", "position": "top-right", "size": "l", "color": "#ff5c8a" },
  { "id": "frame-arch", "position": "center-behind", "size": 760 }]
```

- `position`: `auto` (default — deterministic edge/corner slots that
  avoid the caption zone and headline centre), `top-left`,
  `top-right`, `bottom-left`, `bottom-right`, `left`, `right`, `top`,
  `bottom`, `center-behind` (big frame/mask behind the scene).
- `size`: `xs` `s` `m` `l` `xl` or pixels 40–1000. Frames/patterns
  default large, dividers wide, the rest medium.
- `color` / `color2` (`colour` also accepted): any plain CSS colour;
  default is the theme accent / accent2 (amber/mint unthemed).
- `opacity`: 0–1 (patterns default faint). `rotate`: degrees.

Unknown ids, positions or sizes fail validation with a short error
pointing to `node scripts/list.mjs shapes`.
Shapes compose with any character, background, design, theme and
style, in both templates. 2–4 shapes per scene reads best; frames
and masks suit `center-behind` at `xl` or a pixel size.

- geometry (100): `circle` `ring` `semicircle` `oval` `square` `rounded-square` `rectangle` `triangle` `diamond` `pentagon` `hexagon` `octagon` `trapezoid` `parallelogram` `plus` `x-cross` `checkmark`
- stars-bursts (80): `star-4` `star-5` `star-6` `star-8` `star-12` `sparkle` `star-burst` `seal-rosette` `sunburst` `explosion-burst` `pow-burst` `asterisk`
- organic (100): `blob-1` `blob-2` `blob-3` `amoeba` `puddle` `cloud-shape` `thought-cloud` `droplet` `leaf` `petal` `flower` `heart` `crescent-moon` `flame` `wave-blob`
- arrows-pointers (70): `arrow-right` `arrow-curved` `arrow-zigzag` `arrow-double` `block-arrow` `chevron` `chevron-double` `play-triangle` `location-pin` `cursor` `pointer-hand`
- speech-labels (80): `speech-round` `speech-square` `speech-oval` `speech-spiky` `tag-label` `ribbon-banner` `flag-pennant` `ticket-shape` `price-burst` `shield` `medal` `crown`
- frames-masks (80): `frame-arch` `frame-circle` `frame-rounded` `frame-scallop` `frame-wavy` `frame-torn` `frame-stamp` `mask-blob` `mask-hexagon` `mask-diamond` `mask-star` `mask-heart`
- lines-patterns (110): `line-wavy` `line-zigzag` `line-dotted` `line-dashed` `spiral` `swirl` `confetti` `dots-grid` `plus-pattern` `triangle-pattern` `checker` `stripes` `halftone-dots` `concentric-rings` `orbit-rings` `target` `grid-cross`
- icons-nature (70), icons-animals (75), icons-food (75),
  icons-tech (60), icons-transport-home (65), icons-life (65):
  generated glyph ids via `node scripts/list.mjs shapes <family>`
  (e.g. `cat-head`, `apple`, `laptop`, `bus`, `soccer-ball`,
  `rain-cloud`, `badge-hex-emblem`, `mask-scallop-ring`,
  `pattern-honeycomb-dense`, `north-star-diamond`)
- silhouettes (21): `tree` `mountain` `sun` `rainbow` `lightning` `snowflake` `gear` `key` `lock` `bell` `bulb` `rocket` `plane` `car` `house` `phone` `chat-shape` `camera` `music-note` `book` `gift`

Match shapes to the moment (offer → `price-burst` + `confetti`,
growth → `arrow-zigzag` + `target`, love/kids → `heart` + `sparkle`,
premium → `crown` + `seal-rosette`, night story → `crescent-moon` +
`star-4`). Contact sheets: `demo/shapes/shapes-part1.png` …
`part30.png` (36 per sheet, neutral stage) plus `shapes-compose.png`
(shape sets × designs/characters/backgrounds/themes/styles) and
test video `demo/shapes/shapes-1051-test.mp4` (regenerate sheets with
`node demo/shapes/make-sheets.mjs`; verify the library with
`node demo/shapes/verify.mjs`).

## Animations

1,063 original animations — how things move (123 hand-built core
plus 940 generated parametric motion recipes). Design = layout, theme =
colours/fonts, style = drawing look, shape = decoration, animation =
motion. Every animation is a pure function of scene-local time, so
frame capture (`__seek`) is deterministic: same time, same frame,
forwards or backwards. No animation set = the original gentle motion,
unchanged.

Set `"animation": "pop-in"` (one) or `"animations": [...]` (a list) at
plan level and/or per scene. A scene list replaces the plan list;
`"animations": []` on a scene turns plan animations off for that scene.
Entries are id strings, or objects for control:

```json
"animations": [
  "pop-in",
  "confetti-burst",
  { "id": "slide-up-in", "target": "card", "delay": 0.3 },
  { "id": "heartbeat", "duration": 1.2, "easing": "ease-in-out" },
  { "id": "push-left" }
]
```

- `target`: `character` (default for most), `character2`, `headline`,
  `card` (checklist/stat/CTA/design card), `text` (eyebrow + headline
  + sub), `captions`, `scene` (whole scene), `camera` (scene moves,
  captions/brand stay put), `effect` (particle layer). Each animation
  has a sensible default target; text animations default to `headline`,
  transitions to `scene`, camera moves to `camera`, effects to `effect`.
- `delay`: seconds after the scene starts. For exits, seconds before
  the scene ends (exits are timed to finish as the scene ends).
- `duration`: seconds. Defaults are tuned per animation (entrances
  ~0.6–0.9s, transitions ~0.6–0.8s). Loops, character motions and
  effects repeat for the whole scene; camera moves with no duration
  span the whole scene (Ken Burns / pans).
- `easing`: `linear|ease-in|ease-out|ease-in-out|ease-back|
  ease-elastic|ease-bounce|ease-spring`.
- Timing rules: entrances play at scene start, exits at scene end,
  emphasis/character loops and effects run throughout, transitions
  play at the start of the scene they are set on (that scene replaces
  the previous one — set a transition on scene 2+, it is ignored on
  scene 1), camera moves run across the scene.
- Captions stay readable: even if you target `captions`, opacity never
  drops below 0.3 and blur is capped — captions are never hidden.
- `slide-across` / `run-across` end offstage by design (the character
  leaves). `count-up` animates the scene `stat` number, or the first
  number in the headline. `pixelate-transition` is a stepped
  blocky-blur approximation, not true pixel blocks. During a
  transition the previous scene is shown at its end state underneath;
  theme/style colours are those of the incoming scene.
- 2–4 animations per scene reads best (e.g. one entrance + one loop +
  one effect + a transition). Stacking many loops on one target
  combines their transforms.

Generated animations are parametric motion recipes driven by generic
engines (entrance/exit from-states with arc paths and clip reveals,
loop waves, character-motion parameters, letter/word text generators,
transition/camera generators, particle glyph × motion effects) — not
940 individually hand-choreographed motions; siblings share motion
systems. Each is a distinct combination of at least three axes
(category, path/transform/clip/particle, easing/rhythm, target);
duration-only or easing-only variants never count. Only animations a
plan uses are embedded in its HTML. Browse ids with
`node scripts/list.mjs animations [family]`.

Families (1,063): entrance 150, exit 118, emphasis 136, character 132,
text 134, transition 75, camera 67, effects 146, callout 25,
brand-reveal 25, chart-data 20, caption-accent 15, background-motion
10, sticker-pop 10. Core ids (123):

- entrance (20): `fade-in` `slide-up-in` `slide-down-in` `slide-left-in` `slide-right-in` `pop-in` `bounce-in` `elastic-in` `zoom-in` `spin-in` `flip-in` `swing-in` `drop-in` `rise-up` `blur-in` `wipe-in` `circle-reveal` `grow-corner` `overshoot-in` `tilt-in`
- exit (13): `fade-out` `slide-up-out` `slide-down-out` `slide-left-out` `slide-right-out` `shrink-out` `spin-out` `drop-out` `blur-out` `pop-out` `flip-out` `zoom-away` `swing-out`
- emphasis (16): `pulse` `heartbeat` `heartbeat-double` `wiggle` `shake` `bounce-loop` `float-loop` `sway` `spin-slow` `jelly` `breathe` `glow-pulse` `bob-loop` `rock` `tremble` `nod`
- character (17): `hop` `jump` `dance-bounce` `celebrate-jump` `spin-character` `peek-left` `peek-right` `slide-across` `run-across` `walk-bob` `point-bounce` `wave-bounce` `tilt-body` `squash-stretch` `float-character` `bow` `march`
- text (14): `typewriter` `word-pop` `letter-rise` `letter-wave` `letter-bounce` `headline-slam` `underline-draw` `highlight-sweep` `marker-circle` `strike-draw` `count-up` `scramble-text` `split-reveal` `text-glow-in`
- transition (15): `crossfade` `push-left` `push-right` `push-up` `push-down` `zoom-through` `circle-wipe` `diagonal-wipe` `blinds-wipe` `pixelate-transition` `blur-transition` `flash-transition` `dip-transition` `star-wipe` `heart-wipe`
- camera (12): `ken-burns-in` `ken-burns-out` `pan-left` `pan-right` `pan-up` `pan-down` `push-in-fast` `pull-back` `camera-shake` `camera-tilt` `parallax-drift` `orbit-drift`
- effects (16): `confetti-burst` `confetti-rain` `sparkle-burst` `sparkle-trail` `hearts-float` `bubbles-rise` `snow-fall` `rain-streaks` `leaves-fall` `fireworks` `ring-ripple` `shockwave` `speed-lines` `dust-puff` `magic-swirl` `stars-twinkle`

Contact sheets: `demo/animations/animations-part1.png` … `part54.png`
(every animation as start/mid/end frames) plus
`animations-compose.png` (generated animations × characters/designs/
themes/backgrounds/styles/shapes) and test video
`demo/animations/animations-1063-test.mp4` (regenerate sheets with
`node demo/animations/make-sheets.mjs` then
`python3 demo/animations/compose-sheets.py`; verify the library with
`node demo/animations/verify.mjs`).


## Step 2 — stills QA (always)

```bash
node scripts/make.mjs plan.json --stills
```

This synthesizes voice, builds timing, and saves one PNG per scene to
`openanimate-out/stills/`. **Open and inspect every still.** Fix the plan
(shorter headline, fewer items, different pose/prop position) and re-run
until every frame is clean: no cut-off text, no overlap, character visible,
captions readable (story style).

## Step 3 — render

```bash
node scripts/make.mjs plan.json
```

Outputs `openanimate-out/<title>.mp4` (1080×1920, 30fps, voiceover
loudness-normalized) plus a `.srt` caption sidecar. Then verify:

```bash
node scripts/qa.mjs openanimate-out/<title>.mp4
```

QA extracts sample frames and checks resolution, duration, audio stream
and non-blank frames. Report the file path, duration and size to the user.
If they want changes, edit the plan JSON and re-render — never hand-edit
the MP4.

## Voices

**255 free voices** (231 natural incl. 2 original signature blends + 4 Urdu/Hindi signature presets + 24 robotic fallback), several
engines, all local, no pitch-shifted variants counted:

**Voice quality (overhaul 2026-12-19):** every chunk passes one clean
master chain — soxr 48 kHz, gentle high-pass/de-ess/presence, soft
compression, measured linear gain to consistent loudness (no dynamic
loudnorm pumping), true-peak limiter; final mix AAC 192 kbps.
Rounds 2-3 de-box: mud/box/honk dips, presence + air shelf +
exciter (sources are 22-24 kHz, nothing above ~11 kHz), gentler
compression. Round 3 correction is adaptive per chunk (raw
spectrum measured; dark/boxy voices get stronger correction +
parallel-clarity blend, bright voices stay gentle) and final-mix
stereo openness defaults to natural (phone-safe) via plan
`"voiceSpace": "studio"|"natural"|"wide"` (default natural,
mono-compatible; CLI `--voice-space`, MCP `voiceSpace`).
Clean-voice default: templates do not auto-stack tone+controls; explicit plan voice gets no template shaping; dramatic/cinema is opt-in. Music default 22, SFX 50, stronger ducking. Shaping layers are capped/damped so template stacks stay natural.
Voices have honest tiers (`node scripts/list.mjs voices`): studio 4,
good 194, basic 24 (explicit use only, never a default), robotic 24.
Prefer studio/good voices for narration. Honest limit: free local
TTS does not equal paid studio voices; Kokoro studio tier is closest,
Piper varies, robotic fallback stays robotic.

- **Kokoro-82M (54, Apache-2.0):** American English 20, British
  English 8, Mandarin Chinese 8, Japanese 5, Hindi 4, Spanish 3,
  Brazilian Portuguese 3, Italian 2, French 1; 29 female, 25 male.
- **Piper (138, license-audited):** Urdu 2 (Fasih male, Aegis female —
  cards say MIT, chain flagged, see Mouth), English 54 (incl. 37 documented regional-accent speakers:
  VCTK Scottish/Irish/Northern Irish/Welsh/Canadian/South African/
  Australian/New Zealand/Indian/New York/Southern US/Northern &
  Southern English, Jenny (Dioco) Irish, Australian LibriVox),
  Dutch 9, Spanish 7, Ukrainian 5, German/
  French/Polish/Portuguese/Persian 4 each, and 25 more languages. Only voices
  whose license clearly permits free redistribution and commercial use
  are included (CC0, CC BY, public domain, Apache-2.0, MIT,
  Unlicense, plus Jenny (Dioco) under her attribution license —
  commercial use permitted, voice credited as "Jenny (Dioco)";
  attribution is recorded per voice in the registry). 95 catalog
  models were excluded —
  non-commercial, ShareAlike, copyleft, or unclear licenses; full audit
  in `demo/voices/piper-license-audit.md`. Hindi/Indonesian Piper
  voices are non-commercial, so they are NOT included (native Hindi
  comes from Indic Tiny Devanagari voices below; Kokoro Hindi voices
  remain for Hindi-accent English).
- **Missing-languages voices (30, audits
  `demo/languages-missing/audit.md`,
  `demo/hindi-japanese-native/audit.md`):** Hindi, Bengali, Tamil, Marathi,
  Gujarati, Punjabi, Malayalam, Kannada, Odia, Assamese female+male
  (Indic Tiny TTS `indic-<code>-female/male`, CC-BY-4.0 acoustic
  weights trained on AI4Bharat Rasa / LIMMITS-SYSPIN + MIT Vocos
  vocoder; native script only — digits/Latin words are dropped, write
  numbers as words; the repos' CC-BY-SA romanised tables are NOT
  used), Turkish 9 (Enpe AI TTS `enpe-tr-kadin_1..4/erkek_1..5`,
  Apache-2.0, numbers spelled out), Galician male Brais
  (`nos-gl-brais`, Proxecto Nós, Apache-2.0/CC BY 4.0). Models
  download on first use (~37–132 MB).
- **eSpeak robotic fallback (24):** Indonesian, Korean, Thai, Malay,
  Sindhi, Sinhala, Swahili, Amharic, Catalan, Irish, Hebrew, Kurdish
  (Kurmanji) — two variants each, `espeak-<code>` and
  `espeak-<code>-female` (female = +f3 pitch/formant variant, NOT a
  real female speaker; gender is null). eSpeak NG formant synthesis:
  **robotic, not a natural voice** — say so to the user, never present
  these as native speakers. Every entry carries
  `quality: "robotic-fallback"`. Synthesizer is
  `@spelling-creator/spellophone` (eSpeak NG 1.52.0 WASM,
  GPL-3.0-or-later): an optional npm component, never bundled into
  this MIT skill (same pattern as piper-phonemize-node), offline after
  install, **Node 24+ required** for these voices only (core stays
  Node 20+; clear error otherwise). Intelligibility varies: Thai
  phonemes rough, unvocalized Hebrew consonant-heavy. Filipino,
  Pashto, Hausa, Yoruba have no eSpeak voice and stay unsupported.
  Sampler/sheet/test video: `demo/espeak-robotic/`.

Browse: `node scripts/list.mjs voices` (filter by language prefix, e.g.
`voices ur`, or by engine `voices piper` / `voices espeak`). Registry:
`scripts/lib/voice.mjs` + `scripts/lib/voice-piper.mjs` +
`scripts/lib/voice-languages-extra.mjs` + `scripts/lib/voice-espeak.mjs`. Samples:
`demo/voices/samples/`; test videos regenerable with demo scripts (not shipped).

Set `"voice": "<id>"` at plan level (default `af_heart`), override per
scene with `"voice"` on a scene (dialogue between characters), or pass
`--voice <id>` on `make.mjs`. Unknown ids fail with a short error
pointing at the list command. Strongest English narration:
`af_heart` (grade A), `af_bella` (A-), `af_nicole` / `bf_emma` (B-).

Piper specifics: write narration in the voice's own language/script
(Urdu script for Urdu voices, etc.) — Piper phonemizes natively via
espeak-ng. Each Piper model downloads on first use (roughly 15–130 MB
per voice) into `~/.cache/openanimate/voices` (override with
`OPENANIMATE_VOICE_CACHE`), so first use needs internet; after that it
is offline. Piper needs the optional `piper-phonemize-node` package
(espeak-ng, GPL-3.0 — a separate component, not part of this MIT
skill's code; `npm install` installs it as an optional dependency).
Multi-speaker Piper models use speaker 0. Quality varies by voice —
test before main narration.

Honest limits: Kokoro narration text is phonemized as English, so
Kokoro non-English voices speak English narration in their own
voice/accent; Piper voices speak their native language; eSpeak
fallback voices speak native text robotically (formant synthesis).
User's own
recorded narration is supported via `--audio file.wav` on `make.mjs`
(captions then use proportional timing; check sync in stills).

## Voice characters

**1,216 voice characters** — original presets over the base
voices: base voice + pitch (semitones) + speed + formant mode + EQ
profile + effect chain + volume trim, applied as FFmpeg
post-processing (`scripts/lib/audio-fx.mjs`; rubberband pitch when
available, asetrate fallback). Duration is measured after processing,
so caption timing stays correct. 24 families: narrator 84, cartoon
84, accent-world 72, robot-ai 64, monster-villain 64,
mascot-cute/storyteller/young-cartoon 56 each,
hero/elder/cheerful/ads/urdu 48 each, and royal/pirate/wizard/
sports/news/teacher/whisper/radio-dj/trailer/grumpy/meditation 40
each. Browse: `node scripts/list.mjs voice-characters [family]`.
Registry: `scripts/lib/voice-character.mjs`. Samples, sampler, sheet
and test video: `demo/voice-characters/`.

How to use:
- `"voiceCharacter": "<id>"` at plan level, override per scene, or
  `--voice-character <id>` on `make.mjs`.
- `"voiceCast": true` auto-casts 46 core visual characters to matched
  voice characters (pip → pip-voice, draco → draco-voice,
  chef → chef-voice, gizmo → gizmo-voice, wiz → wiz-voice…).
  Explicit `voiceCharacter` beats the cast; explicit base `voice`
  always wins for the base voice while keeping the preset's
  pitch/speed/EQ/FX.
- Duo dialogue: `"speaker": "character2"` on a scene speaks with
  character2's cast voice (or `voiceCharacter2` if set); alternate
  scenes between speakers for a conversation. One narration track
  per scene — two voices never overlap in the same scene.
- Urdu characters (48, family `urdu`) are built on the Fasih/Aegis
  Piper bases: write narration in Urdu script.

Honest limits: parametric presets over the base voices, not 1,216
real people, and no real person is imitated. Heavy pitch shifts
(cartoon/monster/young-cartoon) sound artificial by design.
Young-cartoon voices are pitched adult voices, never real children.
Presets are loudness-normalized with a limiter; test a preset before
main narration if the family is extreme (monster, whisper, radio).

## Tones

**1,144 tones** — a modifier layer on ANY base voice or
1,216 voice characters: pitch/speed deltas + post-normalization volume
trim + a second EQ profile + a second effect chain + a pause profile
(real silence inserted at commas/periods, incl. Urdu ، ۔), merged
with the character preset under safe clamps (pitch −11…+12 semitones,
speed 0.6–1.6, volume −12…+4 dB). 22 families × 52: happy, sad,
excited, angry (controlled), surprised, scared/horror, loving/
romantic, proud, shy, curious, calm, energetic, sleepy/bored,
whisper, dramatic/epic, funny, serious/formal (news, educational),
urgent, mysterious/thriller, motivational, storybook, meditation —
each in soft/mild/strong/extreme intensities. Signature ids are the
plain words (`happy`, `sad`, `dramatic`, `whisper`, `epic`, `horror`,
`sports`, `sales`…); browse with `node scripts/list.mjs tones
[family]`. Registry: `scripts/lib/voice-tone.mjs`. Sampler, sheet and
test video: `demo/tones/`.

How to use:
- `"tone": "<id>"` at plan level, override per scene, or `--tone <id>`
  on `make.mjs` (scene tone beats CLI beats plan tone; `tone2` for
  `speaker: "character2"` scenes).
- Tones combine freely: `voice` + `tone`, `voiceCharacter` + `tone`,
  `voiceCast` + per-scene `tone` (same cast voice, emotion changes
  per scene). Tone EQ/FX stack on top of the character's, so the
  character identity survives.
- Pause shaping needs punctuation: dramatic/suspense/meditation
  tones insert 0.4–1.05s silences after commas and periods, so write
  narration with commas and full stops where you want the beat.
  Duration is measured after all processing, captions stay synced.

Honest limits: tones are prosody/FX presets — the TTS model itself
is NOT emotion-conditioned. A sad tone slows, softens and lowers the
voice; it will not cry. A happy tone brightens and quickens; it will
not laugh. Whisper is breathy EQ + a real volume cut after normalization,
not a true whispered recording. Extreme intensities on already
extreme characters (monster + epic) can sound artificial — test
before main narration.

## Volumes / Controls

**1,096 control presets** — named volume/speed/pitch/EQ/reverb/pause
mixes layered AFTER voice character + tone, plus direct numeric
controls the user sets themselves. 16 families: volume/speed/pitch/
clarity-eq/space-reverb 80 each, broadcast/platform/scene-mix 72
each, podcast/dialogue/cinematic/ads 64 each,
outdoor/intimate/accessibility/retro-device 56 each. Signature ids:
`normal`, `whisper-quiet`, `stadium-loud`, `slow-motion`, `fast-ads`,
`deep-bass`, `chipmunk`, `phone-call`, `radio`, `cinema`, `cave`,
`asmr`, `trailer`, `tiktok-loud`, `youtube-balanced`,
`whatsapp-voice-note`, `classroom-speaker`, `podcast`, `intro-punch`,
`outro-soft`, `background-ducked`, `dialogue-clear`. Browse:
`node scripts/list.mjs controls [family]`. Registry:
`scripts/lib/voice-control.mjs`. Sampler, sheet and test video:
`demo/controls/`.

How to use:
- `"controls": "<id>"` at plan level, override per scene
  (`controls2` for `speaker: "character2"`), or `--controls <id>`.
  A preset is a mix of deltas (speed factor, pitch delta, EQ, space,
  pause profile) with a final loudness trim, so character and tone
  identity survives underneath.
- Direct numbers (plan, per scene, or `--volume/--speed/--pitch` on
  the CLI) are ABSOLUTE final values and win over the preset.
  Precedence: scene direct > CLI direct > plan direct > preset.
  `*Adjust` variants (`pitchAdjust`, `speedAdjust`, `volumeAdjust`)
  are deltas on top of character+tone+preset instead.

| Field | Range | Meaning |
|---|---|---|
| `volume` | 0–100 | percent of normal loudness (100 = normal, 50 = half, 0 = mute) |
| `volumeDb` | −24…+6 | final loudness trim in dB after normalization (boost past 100%) |
| `volumeAdjust` | −12…+12 | loudness delta in dB |
| `speed` | 0.5–2.0 | absolute final tempo multiplier (1 = normal) |
| `speedAdjust` | 0.5–2.0 | tempo multiplier delta |
| `pitch` | −12…+12 | absolute final pitch, semitones (0 = natural) |
| `pitchAdjust` | −12…+12 | pitch delta, semitones |
| `pause` | 0–3 or name | pause-length scale (1 = default, 0 = no added pauses) or a pause profile name (`tight`…`suspense`) |
| `bass` / `treble` | −12…+12 | low/high shelf gain, dB |
| `brightness` | −12…+12 | presence/clarity gain around 4 kHz, dB |
| `echo` / `reverb` | 0–100 | echo / room-hall amount (0 = dry) |

Example: plan `"controls": "cinema", "volume": 80`, one scene
`{ "controls": "asmr", "speed": 0.85 }`, another
`{ "speed": 1.35, "pitch": 3, "pause": "dramatic", "reverb": 55 }`.
Out-of-range numbers fail validation with the valid range named.
Loudness intent is applied after normalization, so quiet presets really
land quiet and loud presets really land louder; a final limiter
keeps peaks at or below about −1 dB. Duration is measured after all
processing, so speed/pause changes keep captions synced.

Honest limits: extreme pitch/speed sounds artificial by design
(chipmunk, slow-motion) and intelligibility drops past about
±9 semitones or 1.8× speed. Echo/reverb are FFmpeg `aecho`
approximations, not true convolution reverb of a real room.

## Accents

**2,440 accent presets** — a real base voice (the accent identity
comes from that voice) + prosody/EQ shaping + a delivery style
(news, story, teacher, ads, friendly, formal, energetic, calm,
documentary, podcast, greeting, kids-story). 80 families built ONLY
from accents/languages actually present in the voice registry: american
112, british 80, urdu-pakistani 64, spanish-spain/chinese-english/
portuguese-brazil/german 56 each, french/dutch/ukrainian/persian 48
each, indian-english/japanese-english/italian/polish 40 each,
spanish-mexico/flemish/russian/hungarian/kazakh 32 each,
arabic-jordan/czech/norwegian/swedish/telugu/basque 24 each, and
bulgarian/welsh/danish/greek/estonian/finnish/lithuanian/latvian/
nepali/romanian/slovak/slovenian/albanian/uzbek/vietnamese 16 each.
Missing-accents families (documented speakers only, audit in
`demo/accents-missing/audit.md`): australian 64, scottish/irish/
canadian 48 each, south-african/southern-us 40 each,
northern-irish/indian-native/new-york/northern-english 32 each,
welsh-english/new-zealand/southern-english 16 each.
Native-text families: hindi-native 40 (Devanagari), japanese-native
40 (kana/kanji, flat pitch accent) — distinct from indian-english /
japanese-english (same Kokoro voices, English text).
Robotic-fallback families (16 each, `quality: "robotic-fallback"`,
native text, eSpeak formant voices — robotic, not natural accents):
indonesian-robotic, korean-robotic, thai-robotic, malay-robotic,
sindhi-robotic, sinhala-robotic, swahili-robotic, amharic-robotic,
catalan-robotic, irish-robotic (Irish language — distinct from the
irish English-accent family), hebrew-robotic, kurdish-robotic.
Signatures: `<name>-robotic-accent` (e.g. `korean-robotic-accent`).
Signature ids: `american`, `american-narrator`, `american-news`,
`british`, `british-narrator`, `british-news`, `scottish`, `irish`,
`australian`, `canadian`, `south-african`, `new-york`,
`southern-us`, `northern-irish`, `welsh-english`, `new-zealand`,
`pakistani-urdu`, `pakistani-urdu-female`, `urdu-news`,
`urdu-teacher`, `indian-english`, `spanish-accent`, `french-accent`,
`german-accent`, `japanese-accent`, `arabic-accent`, `persian`.
Browse: `node scripts/list.mjs accents [family]`. Registry:
`scripts/lib/voice-accent.mjs`. Samplers, sheets and test videos:
`demo/accents/` and `demo/accents-missing/`.

How to use: `"accent": "<id>"` at plan level, override per scene
(`accent2` for `speaker: "character2"`), or `--accent <id>`.
Precedence: scene accent > CLI accent > plan accent. The accent
chooses the base voice unless an explicit `voice` is set — explicit
`voice` always wins for the base, and the accent shaping (pitch/
speed/pause/EQ) still applies. Accent base also beats the voice
character preset's base; accent combines with `voiceCharacter`,
`tone` and `controls`. Every preset carries `narrationLanguage`:
write narration in that language. Kokoro non-English voices speak
English narration in their own accent (`narrationLanguage: "en"`);
Piper presets are native-language presets (e.g. `ur-PK`): write
native text and they speak it natively. English text through a
Piper voice is only an accented attempt (the `german-accent` /
`arabic-accent` signatures are labelled for it) — quality varies,
test first.

Honest limits: Australian, Scottish, Irish, Canadian, South
African, New York and Southern US accents now come from real
documented speakers (VCTK speaker table, Alba corpus, Jenny
(Dioco), Australian LibriVox model whose accent was judged by ear
by its maintainer). Still NOT offered: Texan (Southern US voices
are North Carolina/Alabama/Tennessee, not Texas) and Cockney (no
documented Cockney speaker in license-safe sources) — never fake
them with shaping. Indonesian/Korean/Thai/etc. accent families are
robotic fallback only (see above), never natural accents. Bengali/Tamil/Turkish/Marathi/Gujarati/Punjabi/Malayalam/
Kannada/Odia/Assamese/Galician accent families are native-text only. Accent presets are delivery/prosody
variants over real voices, not new speakers.

## Languages

**62 languages, 2,080 language presets** — derived only from the
255 voices. **50 natural native + 12 robotic-fallback** (never say
"62 native"): the 50 natural languages speak native text: English, Urdu,
Hindi, Japanese,
Bengali, Tamil, Turkish, Marathi, Gujarati, Punjabi, Malayalam,
Kannada, Odia, Assamese, Galician, Spanish, German, French, Dutch,
Ukrainian, Portuguese, Chinese, Persian, Polish, Hungarian, Kazakh,
Italian, Arabic, Russian, Czech, Swedish, Norwegian, Telugu, Basque,
Bulgarian, Welsh, Danish, Greek, Estonian, Finnish, Lithuanian,
Latvian, Nepali, Romanian, Slovak, Slovenian, Albanian, Uzbek,
Vietnamese, Icelandic. Write the narration in that language and script and it is
spoken natively. Hindi uses Indic Tiny Devanagari voices; Japanese
uses the Kokoro jf_*/jm_kumo voices with kuromoji dictionary readings
+ kana→phoneme rules (dictionary pronunciation, flat/approximate
pitch accent; unknown kanji/Latin words are skipped with a warning —
write them in kana). Urdu/Hindi pronunciation layer respells known
words for the engine only (captions keep original text; full
"Assalam-o-Alaikum", Hindi नमस्ते; per-voice `ur@<voice-id>` /
`hi@<voice-id>` overrides for weaker models like Aegis and the
Hindi female voice; dictionary
`scripts/lib/pronunciation-dictionary.json`, user-extensible via
`OPENANIMATE_PRONUNCIATION_DICT`, off via
`OPENANIMATE_PRONUNCIATION=off`); unseen words may still err —
ear-check `demo/pronunciation/` A/B samples. English text on the Hindi/Japanese Kokoro
voices stays accent-English (`hindi-english-narrator`,
`japanese-english-narrator` presets). Indonesian, Korean, Thai, Malay,
Sindhi, Sinhala, Swahili, Amharic, Catalan, Irish, Hebrew and Kurdish
(Kurmanji) speak native text via the **robotic fallback** voices
(24 presets each, signatures like `korean-robotic`; the build warns
when a robotic preset is chosen). Filipino, Pashto, Hausa and Yoruba
are not supported (no natural voice and no eSpeak voice; audits in
`demo/zubaanen-accents-2/audit.md`). Browse:
`node scripts/list.mjs languages` (code, name, native name, voice
count, native-text yes/no, quality native|robotic-fallback, direction) and
`node scripts/list.mjs language-presets [code]`. Registry:
`scripts/lib/language.mjs`. Sampler, sheet and test video:
`demo/languages/`.

How to use: `"language": "ur"` at plan level, override per scene
(`language2` for `speaker: "character2"`), or `--language ur`. The
value may be a language code (`ur`, `es`, `de`…), a variant code
(`en-GB`, `es-MX`, `nl-BE`…), a preset id (`urdu-female`,
`urdu-news-reader`, `spanish`, `german-narrator`…), or `"auto"`.
Add `"voiceGender": "female"` (or `"male"`) to prefer a documented
male/female base voice where known (Urdu Fasih/Aegis, English Kokoro;
most Piper genders are undocumented). A preset = language + real
native base voice + delivery shaping (news/story/teacher/ads/
friendly/formal/energetic/calm/documentary/podcast/greeting/
kids-story). Base-voice precedence: explicit `voice` > accent >
language preset > voice-character preset; language shaping applies
after accent shaping and combines with `voiceCharacter`, `tone` and
`controls`. Mixed-language videos work: set `language` per scene.

`"language": "auto"` detects the narration script per scene and
routes it to a native voice: Arabic script is split into Sindhi
(ڀ ڄ ڇ ڏ ڍ ڳ ڱ ڪ, robotic) / Urdu / Persian / Arabic by distinctive
letters (ے ھ ٹ ڈ ڑ vs پ چ گ ژ),
Cyrillic into Kazakh / Ukrainian / Bulgarian / Russian, Devanagari
Marathi/Nepali/Hindi, Bengali script Bengali/Assamese, plus Tamil,
Gujarati, Gurmukhi (Punjabi), Malayalam, Kannada, Odia, Greek,
Telugu, Han (Chinese), kana (Japanese), Hangul (Korean robotic),
Thai, Sinhala, Ethiopic (Amharic robotic) and Hebrew (robotic).
Turkish/Galician and the Latin-script robotic languages
(Indonesian/Malay split by adalah vs ialah, Swahili, Catalan, Irish,
Kurdish) are stopword heuristics. Detector: 62/62 registry samples.
Latin-script languages are only a diacritic/stopword heuristic and
default to English — set the code explicitly for Spanish/French/etc.
If the narration script clearly mismatches the chosen language, the
build logs a warning (it does not fail). Urdu/Arabic/Persian/Sindhi/Hebrew captions
render right-to-left with Arabic/Hebrew font stacks; word
highlighting follows the spoken order.

Honest limits: Piper native quality varies by voice (some are quiet
or robotic; test before main narration); Kokoro non-English voices
are accented English except Japanese (native kana/kanji text via
kuromoji/IPADIC dictionary readings, flat pitch accent, unknown
kanji/Latin words skipped); Hindi native is Indic Tiny Devanagari
(digits/Latin words dropped — write numbers as words; romanised
Hindi unsupported, the CC-BY-SA romanised tables are not used);
language presets are delivery
variants over real voices, not new speakers; the 12 robotic-fallback
languages are formant synthesis with varying intelligibility (Thai
rough, unvocalized Hebrew consonant-heavy) and need Node 24+ plus
the optional GPL spellophone package.


## MCP Version (OpenAnimate as tools)

This skill also ships a local MCP server (`mcp/server.mjs`, stdio, no
API keys/hosting) so MCP-capable tools can call OpenAnimate directly:
`openanimate_list_categories`, `openanimate_search_presets`,
`openanimate_get_preset`, `openanimate_scaffold_plan`,
`openanimate_validate_plan`, `openanimate_create_video`,
`openanimate_text_to_speech`, `openanimate_edit_video`,
`openanimate_reverse_engineer`, `openanimate_sculta` (Sculta 3D
preset/recipe → looping clip + scene snippet; no args lists presets
+ install state), `openanimate_sculta3d` (ORIGINAL Sculta example/script -> GLB +
studio views clip + snippet), `openanimate_generate_video`
(prompt/message/voice/reference/rea, unlimited length),
`openanimate_rea` (official REA evidence -> original explainer plan),
`openanimate_eyes` (see a video frame by frame),
`openanimate_unirig` (UniRig auto-rigging check/recipe, external
GPU/Colab), `openanimate_motion_director` (shot plan/audit/cues/
checklist; render with `"director": true`), `openanimate_doctor`.

If you are an AI tool with these MCP tools available, prefer them over
shelling out: list categories → search presets for template/voice/
language ids → scaffold a plan → write real narration (replace every
[placeholder]) → validate → create_video. Rendering takes minutes;
first use downloads the free voice model. Setup configs for Claude
Code, Cursor, Claude Desktop, Antigravity, VS Code and Codex are in
`mcp/README.md`; live test in `demo/mcp/test-mcp.mjs`.


## Troubleshooting

Read `references/troubleshooting.md` for: FFmpeg/Chrome missing, model
download failures, slow renders, text overflow, voice quality, Windows
notes. Run `node scripts/doctor.mjs` first — it names the exact problem.

## Built-in editing

When the user wants to change a video that already exists (fix a
headline, swap a character, reorder/trim scenes, rewrite one
scene's narration), do NOT re-render from scratch. Use the editing
pipeline — it caches each scene's narration audio and silent video
segment by content hash and re-renders only what changed:

```bash
node scripts/edit.mjs plan.json            # first run populates the cache
node scripts/edit.mjs plan.json --set 2.headline="New headline" --set 2.character=hoot
node scripts/edit.mjs plan.json --move 3:1 --trim 0.5:12 --plan-out edited.json
node scripts/edit.mjs --help
```

Ops (scene numbers 1-based, `--ops ops.json` for a JSON list):
`set-scene {scene, fields}`, `set-plan {fields}`, `move {scene,to}`,
`reorder {order}`, `remove {scene}`, `duplicate {scene,fields?}`,
`insert {after,scene}`, `split {scene,narrationA?,narrationB?}`,
`merge {scene}`, `hold {scene,seconds}`, `trim {start?,end?}`.
MCP equivalent: `openanimate_edit_video` (plan or planFile + ops).
Report the cache stats it prints (video/audio hits, rendered frames)
so the user sees what actually re-rendered.

Rules: narration change re-synthesizes only that scene; music/SFX/
voice changes never re-render frames; global theme/style changes
re-render all scenes; moved scenes re-render (position-dependent
progress/badges). Renders via `make.mjs` do not fill the editing
cache — run `edit.mjs` once on the plan first. Cache:
`~/.cache/openanimate/editing` (`OPENANIMATE_EDIT_CACHE` / `--cache`).
Demo + verify: `demo/editing/verify.mjs`.

## Reverse engineering a reference style

When the user gives a reference video/image and wants "a video like
this" for their own topic, use reverse engineering — structure/style
measurement mapped to OpenAnimate presets, then an original plan:

```bash
node scripts/reverse.mjs reference.mp4 --topic "user's own topic"
# -> openanimate-out/reverse-<name>/{analysis.json,report.md,plan.json}
```

MCP equivalent: `openanimate_reverse_engineer`. Report the mapped
presets with their confidences/reasons, replace the scaffold's
placeholder headlines/narration with the user's real script, validate,
then render. Guardrail: never copy the reference's frames, audio,
exact text, characters or logos — style/structure inspiration only,
original output. Narration text is not extracted by reverse itself;
Ears (`scripts/ears.mjs`) transcribes it separately when installed. Demo + verify:
`demo/reverse/verify.mjs`.

## Eyes: see a video frame by frame

When the user gives a reference video and wants OpenAnimate to actually
SEE it (visuals, frame by frame), or wants a created video checked
visually, use Eyes — not just reverse-engineering measurements:

```bash
node scripts/eyes.mjs reference.mp4                 # host mode (default)
node scripts/eyes.mjs out/video.mp4 --purpose self-qa --mode both
node scripts/eyes.mjs reference.mp4 --drill 4:7 --drill-fps 6
node scripts/eyes.mjs --download   # local MiniCPM-V companion, ~1.6 GB once
```

MCP equivalent: `openanimate_eyes`. Every frame is scanned
deterministically (cuts, black/freeze/flash, brightness, caption-band
changes — facts). Keyframes become timestamped contact sheets +
full-size frames: in host mode YOU open and describe them (you can see
images; cite burned timestamps; report only what is visible, never
invent brands/names/dialogue). Local mode asks MiniCPM-V 4.6
(Apache-2.0) via llama.cpp (MIT), external in
`~/.cache/openanimate/eyes`, never bundled. Honest limits, say them
plainly: AI understanding covers keyframes only (every-frame AI on CPU
would take 1-3 hours per 30s reel; local mode measured ~60-70s per
contact sheet on the dev VM), model output is an AI-guess,
Urdu Nastaliq reading is unverified, contact sheets lose small text
(use full-size keyframes for captions). Drill-down (`--drill`) densely
re-samples a range for lip-sync/continuity checks. Demo + verify:
`demo/eyes/verify.mjs`.

## Ears: hear speech, get text + word timestamps

When the user gives a voice recording or reference video and wants
the spoken words as text/captions, or voice-route captions without a
supplied transcript, use Ears:

```bash
node scripts/ears.mjs --download            # once: build whisper.cpp + model
node scripts/ears.mjs recording.wav --language ur
node scripts/ears.mjs reference.mp4 --language en --model turbo
node scripts/generate.mjs --voice recording.wav --language ur  # auto-captions
node scripts/eyes.mjs reference.mp4 --ears ur   # visuals + narration
```

MCP equivalent: `openanimate_ears`. whisper.cpp (MIT code + weights) +
Silero VAD (MIT), external in `~/.cache/openanimate/ears`, never
bundled. ALWAYS force `--language ur|hi|en` when known — auto-detect
can return Urdu speech in Devanagari script. Honest limits, say them
plainly: Urdu/Hindi is draft quality (~22-32% word error published;
small model worse) so captions must be corrected before publishing;
word timestamps are caption-grade; Roman output is a
dictionary-grade draft (native script is the truth); no speaker
labels. Urdu/Hindi default to the turbo model when downloaded,
with a native-script bias prompt + known-pattern corrections
(raw kept) and low-confidence word flags. If the companion is missing, say so
and offer `--download` — never fake a transcript. Demo + verify:
`demo/ears/verify.mjs`.

## Mouth: signature voice + phoneme-timed lip sync

For a consistent channel narrator, use `signature-female` (Noor) or
`signature-male` (Rayan) — original Kokoro style-vector blends
(Apache-2.0, frozen recipes in the registry, deterministic, no
cloning). Urdu/Hindi equal-importance signature voices (Step 2):
`signature-ur-female` Noor Urdu, `signature-ur-male` Rayan Urdu,
`signature-hi-female` Noor Hindi, `signature-hi-male` Rayan Hindi —
honestly frozen presets (fixed base voice + pitch/speed/EQ/formant
recipe), not trained blends or clones, not the same speaker across
languages. Urdu bases Fasih/Aegis licence chain flagged unresolved
(`demo/mouth/audit.md`, never call them clean MIT); Hindi bases
Indic Tiny CC-BY-4.0. Roman Urdu/Hindi route defaults to Rayan
Urdu / Noor Hindi. Kokoro chunks
carry measured phoneme durations from the Apache-2.0 timestamped
ONNX export (cached in `~/.cache/openanimate/mouth`); lip sync uses
15-viseme coarticulation with closure/rounding anticipation rendered
as 7 shapes + jaw. Piper timings are labelled estimates. Recorded
audio keeps energy+letters (Ears timestamps). Honest limit: cartoon
lip sync, not phoneme-perfect. Demo + verify: `demo/mouth/verify.mjs`.

## Hindi + Urdu voices (Step 2, 2026-12-23)

Working CPU voices in the 255: `nawa-ur-female`/`nawa-ur-male`
(Nawa-TTS MIT, ~12 MB download) + `matcha-ur` (Urdu Matcha-TTS
Apache-2.0, ~64 MB); Kokoro Hindi 4 now native Devanagari via
espeak-ng hi G2P. 19 more licence-clean Hindi/Urdu artists are
**companion link-only** (Indic-Speak/Veena/Svara/Parler/FastSpeech2;
3B or gated, GPU recipe) — never count them as working voices.
Catalogue: `node scripts/voices-hindustani.mjs list|recipe <id>`.
Demo + verify: `demo/voices-hindustani/verify.mjs`.

## Hindi + Urdu variations/expressions/accents (Step 3, 2026-12-23)

390 working **recipe presets** over 15 Hindi/Urdu base voices:
10 expressions (khush/udaas/ghussa/hairan/phusphusahat/elaan/
kahani/khabar/bachon-wali/daraoni) x15 = 150, 6 accent flavours
(karachi/lahore-punjabi-urdu/delhi/mumbai/lucknowi/hyderabadi
andaaz) = 60, 12 variations (narrator/dost/ustad/villain/hero/
heroine/bacha/bachi/dada/dadi-nani/reporter/salesman) x15 = 180.
Fields: plan/scene `voiceExpression` / `accentFlavour` /
`voiceVariation` (plan aliases `expression`/`accent`/`variation`).
Catalogue: `node scripts/voices-hindustani.mjs expressions|accents|variations [hi|ur]`.
84 companion trained-style combos stay link-only. Honest: prosody/
EQ/FX recipes, NOT trained emotion/accent models, not native
regional speakers, bacha/bachi are pitch recipes not child voices.
Demo + sampler + verify: `demo/voice-expressions/`.

## Official REA (Reverse Engineer Anything)

When the user wants to understand how an app/game/website/binary (or a
reference video's structure) works and explain it in a video, use the
official REA link (morluto/rea, MIT, external via free
`npx -y rea-agents`; never bundled):

```bash
node scripts/rea.mjs <target> --question "how does X work?"
node scripts/generate.mjs --rea <target> --question "how does X work?"
```

MCP equivalent: `openanimate_rea`. Plan field `"rea": {target,
question, kind}`. Lawful use only — software the user owns or is
authorized to examine; original explanation only, never copied
assets/code/text/characters/logos. Honest limits: JS/Electron needs
no provider; native decompilation needs Ghidra/Hopper/IDA (not
installed by OpenAnimate, commercial ones need the user's licence);
REA cannot analyze video content (MP4 unsupported) — video targets
combine REA byte-entropy evidence with OpenAnimate video reverse,
labelled plainly. Demo + verify: `demo/rea/`.

## Sculta 3D objects in scenes

Sculta is the separate free 3D companion (simple software-rendered
sculpted meshes — **not Blender**, not photoreal, not bundled yet).
When the user wants a 3D object in the video, first check it is
installed: `node scripts/doctor.mjs` (look for the sculta line), or
MCP `openanimate_sculta` with no args. If missing, say plainly it
must be installed next to OpenAnimate (`../sculta`) or
`OPENANIMATE_SCULTA_PATH` set — never fake a 3D render.

Scene field (plan level = default for all scenes, scene wins):

```json
"sculta": { "preset": "robot-head", "animation": "turntable" }
"sculta": { "recipe": { "objects": [{ "primitive": "sphere",
  "material": { "color": "#ff8855" },
  "brushes": [{ "type": "inflate", "center": [0, 1, 0], "radius": 0.8 }] }] },
  "animation": "bounce", "placement": "background" }
"sculta": { "recipe": "my-scene.json", "placement": "card" }
```

Presets: robot-head, mascot-blob, rocket, tree, house, trophy.
Animations: turntable, bounce, spin, none (+ speed 0.1-4;
default = the preset's/recipe's own animation).
Placement: same as media (card default, background, inset,
split-top/bottom, circle, arch, polaroid, full-caption...).
Optional material (colour/object override), brushes, camera,
lights, background colour (transparent frames composite over it in
the MP4, default #141033), seconds (loop, default one full
cycle: turntable 8s, spin/bounce ~4s), fps (15),
width/height, character true/false. CLI: `--sculta <preset>
--sculta-animation <type> --sculta-placement <placement>`. MCP:
`openanimate_sculta` renders a clip + returns a scene snippet;
`openanimate_create_video` accepts plan-level `sculta`.

Frames pre-render once into `~/.cache/openanimate/sculta`
(hash-keyed PNG sequence + looping MP4), then ride the normal
video/media path: captions, character, lip sync, music and editing
keep working. One of sculta/photo/photos/video per scene (a scene
photo/video overrides a plan-level sculta default).

Honest limits: software renderer, simple shaded meshes; object
loops on its own clock (does not react to narration); MP4 has no
alpha (composited over background colour; PNG sequence keeps
transparency); rendered below full frame by default and upscaled.
Demo + verify: `demo/sculta/verify.mjs`.

## Original Sculta objects in scenes (sculta3d)

ORIGINAL Sculta (https://github.com/wrong-nebula/sculta) is the
pure-Rust 3D engine (booleans/B-rep, GLB export, studio renders).
Use `"sculta3d"` for it — `"sculta"` above is only our small local
editor companion. When the user wants a real modeled part/object,
prefer sculta3d; check engine with `node scripts/doctor.mjs` or
MCP `openanimate_sculta3d` no args. It is GPL-3.0 and invoked
EXTERNALLY via free `npx -y sculta-3d` (internet once to download,
or OPENANIMATE_SCULTA3D_BIN local binary) — never bundle/copy its
code into MIT OpenAnimate, never fake a render if it cannot run.

```json
"sculta3d": { "example": "rocket" }
"sculta3d": { "script": "mug = cyl(0.45, 0.9, segs=48) | shell(0.06)" }
"sculta3d": { "scriptFile": "part.sculta", "animation": "views",
  "views": ["iso", "front", "right", "top"], "placement": "card" }
```

Examples flange/mug/rocket/trophy (scripts in
demo/sculta-original/examples/). Animation views (crossfade
studio views + slow zoom) / kenburns / none; placement as media;
seconds/size/unit/strict/character optional. CLI `--sculta3d
<example>`. MCP `openanimate_sculta3d`; create_video accepts
plan-level sculta3d. One of sculta3d/sculta/photo/photos/video per
scene. Cache ~/.cache/openanimate/sculta-original (script, GLB,
view PNGs, clip); captions/character/lip-sync/music keep working.
Honest limits: studio stills, light background + view label, no
alpha/true turntable. Demo + verify: demo/sculta-original/verify.mjs.

## Unlimited generation (generate.mjs)

When the user gives a topic, a message, a voice recording, or a
reference and wants a video of any length, use
`node scripts/generate.mjs` (or MCP `openanimate_generate_video`)
instead of hand-writing a huge plan:

```bash
node scripts/generate.mjs --prompt "topic" [--duration 60|--scenes 20|--long] [--language ur] [--seed x]
node scripts/generate.mjs --message "exact words"   # or --message-file f.txt
node scripts/generate.mjs --voice rec.wav [--transcript words.txt]
node scripts/generate.mjs --reference ref.mp4 --topic "my topic"
# any route: --photo img.jpg | --video clip.mp4, --template/--character/--music overrides
```

Rules: exactly one route. No scene/duration cap exists — never tell
the user a length is "too long" for the tool; warn only about render
time/disk (suggest `--fps 12` for very long videos). Message
narration is the user's words verbatim — do not rewrite. Voice route
uses their real recording; without a transcript, captions are
headlines only — say so plainly, never fake transcription. Prompt
narration is scaffold text: offer `--plan-out` so the user/AI can
replace it with a real script, then re-render (only changed scenes
re-render). Long renders chunk + resume via manifest; if a render
is interrupted, rerun the same command. Output is animated style,
not photoreal — never promise otherwise. Demo + verify:
`demo/generate/verify.mjs`.

## Ten new steps (local, unpublished)

1. **Real sounds** — Wikimedia Commons recordings, CC0/public-domain
   ONLY, licence checked per file, download-once cache
   (`~/.cache/openanimate/sounds`) + credits record. Plan cue:
   `"sfx": [{"real": "bell", "at": 0.1}]`; offline falls back to synth
   SFX, never fakes a recording. CLI `scripts/real-sounds.mjs`, MCP
   `openanimate_real_sounds`.
2. **Brain** — node-llama-cpp (MIT) + Qwen3-4B GGUF (Apache-2.0,
   ~2.5 GB external download, never bundled): topic → editable
   scene-plan draft, schema-enforced JSON, no API key. CLI
   `scripts/brain.mjs --topic "..." [--language ur]`, MCP
   `openanimate_brain`. Small-model draft: check facts; template
   fallback works without it.
3. **Roman Urdu + Roman Hindi bridge** (equal importance) — Roman
   Urdu → Urdu script AND Roman Hindi/Hinglish → Devanagari, so
   native voices speak it and captions show native script. 604-word
   shared-Hindustani dictionary + phonetic rules (original, MIT,
   draft-labelled, unknown words reported), auto-detect Urdu vs
   Hindi (assalam/shukriya/bohat vs namaste/dhanyavaad/bahut;
   purely shared sentences are flagged ambiguous, never guessed —
   force with `--lang ur|hi`), names/numbers/code-switching
   handled. Generate message route auto-converts Roman text and
   picks the native voice. IndicXlit/IndicTrans2 (MIT) remain an
   optional external companion for translation en/ur/hi (script in
   `scripts/indic/translate.py`; HF model repos gated/login-only as
   of 2026-12-21, so no download was made). CLI
   `scripts/roman-hindustani.mjs` (old `scripts/roman-urdu.mjs`
   still works), MCP `openanimate_roman_urdu` (modes auto /
   to-urdu / to-hindi / detect / to-roman / translate).
4. **Karaoke captions** — `"captionStyle": "karaoke-ass"`: word-timed
   ASS/libass burn-in from caption timestamps, per-language styles
   (Urdu Noto Nastaliq Urdu RTL, Hindi Noto Sans Devanagari, English
   Noto Sans; libass uses system fonts — doctor reports if the
   Urdu/Hindi families are missing). HTML burned captions (default)
   always use the bundled OFL Nastaliq/Devanagari fonts, auto-loaded
   whenever a plan contains Urdu/Hindi text; caption cards are
   width-aware (Urdu ≤26 chars, Hindi ≤30) and break on Urdu/Hindi
   punctuation (۔ ؟ ।). Verify: `demo/captions-hindustani/`.
4b. **Faceless short formats** — six original niches with beat
   structures (what-if-science, mystery-file, survival-steps,
   history-atlas, true-story-comedy, inside-explainer), script
   discipline (flowing spoken lines, one scene = one 1.5-3.5s cut,
   hook → escalation → myth/surprise → twist → loop ending, facts
   checked with `plan.sources`), a frame-QA checklist, and a
   publish pack (title/caption/hashtags/cover scene). CLI
   `scripts/faceless.mjs list|scaffold "<topic>"|audit plan.json|pack plan.json`.
   Scaffold narration is placeholders to write from checked facts —
   never invented facts, never another creator's script or style.
   Verify: `demo/faceless/`.
4c. **OpenAnimate World humans (Step 3)** — 100,000 original parametric
   cartoon humans (`human-0001`…`human-100000`, unique names + unique
   trait combos; first 10,000 frozen from Steps 1–2) in three style
   families: flat-journey, big-eye, dark-story. Ages
   child/young/adult/elder; skin, face, hair (incl. hijab/turban,
   pigtails, dreadlocks, cornrows, curtain, twinbraids, mullet, fade,
   quiff), eyes, brows, nose, facial hair, glasses, accessories,
   outfits (incl. kurta, sari, shalwar, uniform, denim, cardigan,
   tunic, jumpsuit, gown, sherwani), professions with props, patterns,
   bottom/shoe styles, freckles, dimples, mole and lashes. Same ID =
   same person forever. Catalog is generated in code on demand — no
   large JSON ships with the install; trait search uses a lazily built
   inverted index (milliseconds over 100,000 rows after first build).
   Use any id as a scene `"character"` (poses/expressions/lip-sync
   included). CLI `scripts/humans.mjs count|list|search "<traits>"|
   get <id|name>|export`. MCP category `human-characters`.
   Verify: `demo/human-world/`.
4d. **Graphics keywords + Poly Haven CC0 assets** — 1,394 original
   craft keywords in 5 fields (graphics 915, cinematography 198,
   character-design 121, video-editing 100, animation 60):
   interior-mapping, rim-light, squash-and-stretch, match-cut,
   shape-language,
   depth-of-field, isometric, boolean-operations, watercolour-wash,
   reverb-tail, kerning, … Newer entries carry an Urdu/Hindi gloss.
   Generic craft terms, all guidance written originally. Rule: every keyword pairs with the exact
   detail it changes — `{keyword:"interior-mapping",
   target:"tavern windows"}`; vague "more realistic" alone fails the
   audit. CLI `scripts/graphics.mjs list|count|categories|fields|search|prompt|audit`;
   scene field `"graphics":[{keyword,target}]` or inside
   `three.graphics`. Implemented in the Three.js renderer:
   interior-mapping, instancing-variation, volumetrics, depth-fog,
   ambient-occlusion, rim-light, particle-dust, subsurface,
   normal-detail. **Poly Haven** (all assets CC0, commercial use, no
   attribution required; credits recorded anyway): search/download
   textures/models/HDRIs on demand to `~/.cache/openanimate/polyhaven`
   (never bundled, install stays light). CLI
   `scripts/polyhaven.mjs --search "brick wall"|--download "brick wall"`;
   use a texture as `three:{shape:"house", texture:"dark_brick_wall"}`.
   Not downloaded / offline = original flat colours fallback.
   MCP `openanimate_graphics_keywords` + `openanimate_polyhaven`.
   Verify: `demo/graphics-polyhaven/`.
4e. **UniRig auto-rigging (external companion)** — [UniRig](https://github.com/VAST-AI-Research/UniRig)
   (VAST-AI-Research, Tsinghua + Tripo/VAST, SIGGRAPH 2025; code MIT,
   weights MIT per Hugging Face card reporting, trained on
   Articulation-XL2.0 CC-BY-4.0) predicts a skeleton for any 3D mesh
   (.obj/.fbx/.glb/.vrm) and skins it, outputting a rigged `.glb`.
   Like official Sculta/REA it is **linked, never bundled** — it needs
   an NVIDIA CUDA GPU with >= 8 GB VRAM, so OpenAnimate stays light
   and CPU-friendly. No GPU? Use a **free Google Colab T4** (15 GB):
   proven live 2026-12-22, giraffe -> `giraffe_rigged.glb` (6.4 MB)
   in ~6 minutes with the one-cell recipe (T4 patches included:
   FlashAttention needs Ampere+, so sdpa fallback + flash path off).
   CLI `scripts/unirig.mjs --check|--recipe [--model path]|--notebook
   [out.ipynb]|--about` — `--notebook` writes a ready Colab notebook
   (setup + example + upload-your-model + download cells). MCP
   `openanimate_unirig` (check/recipe/about). Honest limits: skeleton
   quality varies — eyeball the bones before trusting the skin;
   Colab deletes files on runtime reset, so download the result and
   save the notebook in Drive; **rigged .glb playback inside
   OpenAnimate is not built yet** (3D today is Three.js shapes + Poly
   Haven textures; glTF model import + bone animation is the next
   step) — meanwhile the rigged file plays in Blender / three.js /
   any glTF viewer. Verify: `demo/unirig/`.
4f. **Motion Director** — a director/audit layer so scenes move alive
   instead of machine-flat. Shot plan first (one line per beat:
   movement | light | camera | sound, beats landing on stressed
   narration words), then audit, cue sheet and delivery checklist.
   Render it with `"director": true` on the plan or a scene
   (`move`: jump|glide-in|pop|sway, `at`, `duration`, `easing`,
   `light.key`, `camera.moves`, `sound.cue`; `"mode":"flat"` renders
   the deliberate before for comparisons): anticipation crouch, arc
   travel, landing squash/settle, follow-through ribbon lagging the
   leader, soft tinted shadow that agrees with the key light,
   parallax background/foreground (foreground blurred), one slow
   push-in, idle breathing. 7 easing tokens + substepped springs,
   follow-the-leader trail chains, stressed-word cue sheet whose
   `word:n` SFX cues the mixer resolves from real TTS timings.
   CLI `scripts/motion-director.mjs plan|audit|cues|checklist
   <plan.json>`; MCP `openanimate_motion_director`. Original
   implementation of general animation craft, no new dependencies,
   old plans without `director` render exactly as before. Honest
   limits: the audit is heuristic over declared plan fields (it
   cannot see pixels — pair it with Eyes QA on the busiest frames);
   renderer effects are stylised 2D, not physics; loudness targets
   in the cue sheet are mix guidance, while narration loudness
   itself is measured by the render pipeline (loudnorm analysis,
   mastered toward -16 LUFS). Verify: `demo/motion-director/`.
5. **Anime.js motion** — scene `"motion": "stagger-rise"` (also
   pop-in/draw-line/orbit-dots), seekable deterministic timelines.
6. **Render speed** — parallel frame-chunk rendering
   (`OPENANIMATE_RENDER_WORKERS=4`), deterministic seek preserved;
   benchmark in demo/ten-steps.
7. **Icons/fonts/characters** — Tabler subset (MIT, no brand logos),
   Fontsource OFL fonts incl. Urdu/Hindi, DiceBear CC0 avatar styles
   generated locally. Scene `"icon"`, `"avatar"`, `"font"`. List:
   `scripts/assets.mjs`.
8. **Charts/diagrams/code** — scene `"chart"` (ECharts Apache-2.0),
   `"diagram"` (Mermaid MIT), `"code"` (Shiki + Magic Move MIT),
   animated by scene-local time.
9. **Real 3D** — scene `"three": {"shape": "rocket"}` (Three.js MIT,
   original low-poly shapes; Kenney CC0 packs are the documented
   external asset route, licence record required per pack).
10. **Install/publish pack** — `npx skills add HUZ41F4M3M0N/openanimate`
    metadata, MCP Registry `server.json` prepared locally (not
    submitted), pixelmatch visual QA gate, YouTube official upload
    opt-in dry-run (`scripts/youtube-upload.mjs`, user's own OAuth,
    confirm-before-publish, nothing uploaded by default).

All licences: `THIRD_PARTY_LICENSES.md`. Showcase + verify:
`demo/ten-steps/`.


## Visual Premium (9.5 plan Step 1, local)
Bright saturated colour-script presets (6), text safe-zone + auto-fit (no edge cut), pose/expression/camera variety per scene (no adjacent repeat), compact Urdu+Hindi captions, huge bold hook complete within 1s, catchlight + negative-space rules. Default ON in renderer; opt out with `"visualPremium": false`. Verify: `node demo/visual-premium/verify.mjs`.


## Eyes/Ears/Mouth QA + test health (9.5 plan Step 2, local)
Self-QA rules from the Bansi Bhai v3 audit, now in core
(`scripts/lib/visual-premium.mjs`): tight pacing (voice lead-in
<=0.35s, tail <=0.6s — no dead air), pop-in scale floor 0.72 (never
tiny text or empty cards), arithmetically true count-ups (snapped to
step, exact landing), caption coverage check (captions cover the
narration, not summarise it), mouth moves only inside the voice
window. Eyes caption-change detection now records changes that land
on a scene cut. Test health: `node scripts/verify-all.mjs` runs every
`demo/*/verify.mjs` fast with a per-test timeout (`--full` for the
complete sweep, `--only a,b`, `--list`); stale 248-voice tests updated
to 255. Proof: `demo/bansi-bhai-chai-v4/`, audit:
`demo/eyes-ears-mouth-qa/`.
