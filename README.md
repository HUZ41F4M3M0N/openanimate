# OpenAnimate 🎬

**Free, open-source animation videos from a topic.** Tell your AI coding
tool *"make a 40-second animated video about X"* and get a finished
vertical MP4 — script, voiceover, animation, captions — rendered on your
own computer. No paid APIs, no API keys, no watermarks. Free forever.

Works in **Claude Code, Antigravity, Codex, Cursor** and other tools that
support the open Agent Skills (SKILL.md) format.

## What you get

- **Two styles:** Explainer/List (big headlines, numbered sections,
  presenter character) and Story (flat illustrated scenes, bold
  word-by-word captions).
- **1,081 original characters** — 116 hand-built core cast (Pip the
  bean-bot and friends: mascots, animals, kawaii food, professions,
  fantasy, nature, objects, trending styles, blocky game avatars) plus
  965 parametric generated families (222 animals, 154 professions,
  137 kawaii foods, 98 fantasy, 80 blocky avatars, 70 people, objects,
  nature, mascots, monsters, robots, vehicles, instruments, sports,
  seasonal). Generated characters are distinct combinations of species/
  object features, body shape, pattern, accessory, emblem and palette —
  not pure recolors, but siblings share a drawing system (stylized
  mascots, not 965 hand-drawn illustrations). All code-drawn, identical
  in every frame, same 7 poses / 5 expressions for each. Pick with
  `"character": "draco"` in the plan JSON (default `pip`); list every id
  with `node scripts/list.mjs characters`. Contact sheets:
  `demo/characters/characters-part1.png` … `part17.png` (64 per sheet).
- **1,050 original backgrounds** — 267 hand-built core scenes plus 783
  parametric generated families: space 92 (planets, moons, stations,
  nebulae, eclipses, comets, alien worlds), places 110 (city districts,
  villages, old towns, harbours, markets), roads/transport 70
  (highways, bridges, stations, airports, ports), buildings 90
  (schools, hospitals, malls, stadiums, castles, factories), business
  300 (48 shop/service types x layout/time variants plus business
  interiors), home/interiors 110 (rooms x window/time variants),
  nature 130 (beach, forest, waterfall, desert, snow, underwater,
  volcano…), events 70 (birthday, wedding, festival, concert, sports,
  graduation…) and abstract 78 (waves, grids, bokeh, marble, confetti…).
  Generated scenes are distinct combinations of form + layout/feature +
  props/sign/icon + time/weather + palette — not pure recolors, but
  siblings share parametric builders, so compositions repeat within a
  family. Generic sign text only, no brands or real place names.
  Code-drawn SVG with gentle motion and a readability shade; only the
  backgrounds a plan uses are embedded in its HTML. Pick with
  `"background": "corner-cafe"` in the plan JSON, per plan or per scene;
  omit it for the default stage; list ids with
  `node scripts/list.mjs backgrounds`. See
  `demo/backgrounds/backgrounds-part1.png` … `part30.png` (36 per sheet)
  and `demo/backgrounds/backgrounds-compose.png`.
- **1,050 original designs** — layout/composition for every scene:
  character left/right/centre/close-up/corner/peek/duo presenter,
  speech/chat/podcast dialogue, checklist/quiz/poll/fact/tip cards,
  VS/before-after splits, charts/rankings/scoreboards, news/social/
  phone frames, sticky-note/notebook/chalkboard/ticket/newspaper
  frames, price-tag/offer/review/profile business cards, lessons,
  menus, itineraries, title/chapter/end cards, and caption zones.
  125 hand-built layouts + 925 generated layout families (panel kind ×
  character placement × text zone × panel shape × alignment × caption
  zone — not colour swaps; siblings share builders, so compositions
  repeat within a family). Pick with `"design": "quiz-card"` in the
  plan JSON, per plan or per scene; omit it for the classic look. Duo
  designs take a `"character2"`. List ids with
  `node scripts/list.mjs designs`. See
  `demo/designs/designs-part1.png` … `part30.png` (36 per sheet) and
  `demo/designs/designs-compose.png`.
- **1,050 original themes** — colour palette + font mood + gradient
  style + panel treatment + caption colours for the whole video:
  120 hand-built core themes (dark premium, light clean, bold viral,
  pastel kawaii, nature, retro, business/pro, festive, cultural moods,
  gradient/duotone) plus 930 generated themes across 33 families
  (adding neon-cyber, jewel-tones, candy, metallic, paper-ink,
  sports-energy, foodie, tech-ai, wedding-elegant, city-night,
  gemstone, spice, floral and more). Generated palettes are mood tier ×
  hue band × accent scheme × gradient × panel treatment × font mood,
  with a Lab colour-distance audit rejecting near-duplicates — not hex
  tweaks. Design = layout, theme = colours. Pick with
  `"theme": "midnight-gold"` in the plan JSON, per plan or per scene;
  omit it for the original indigo/amber/mint look. Every theme is
  contrast-checked (text ≥ 4.5:1, accent words ≥ 3.2:1) so headlines
  and captions stay readable. List ids with
  `node scripts/list.mjs themes`. See `demo/themes/themes-part1.png` …
  `part30.png` and `demo/themes/themes-compose.png`.
- **1,056 original styles** — the drawing look over the whole scene:
  110 hand-built core styles (ink outlines, hand-drawn, paint, print,
  pixel/retro, material, glow/glass, photo/film, poster,
  board/blueprint, glossy-cute — 10 per family) plus 946 generated
  styles across 31 families (core families expanded to 36 each, plus
  textile-weave, wood-paper-craft, festival-craft, stationery,
  comic-manga, vintage-photo, digital-ui, render-3d, gaming-hud,
  sports-broadcast, cinematic-grade, minimal-line, maximalist-collage,
  stone-metal, nature-texture, food-texture, candy-sweet, cosmic,
  underwater, weather — 33 each). Each generated style is a distinct
  combination of grade + texture overlay + ink/border/radius/shadow +
  headline/character treatment, axis tuples enforced unique. Honestly:
  CSS/SVG filter approximations, not true redraws. Design = layout,
  theme = colours, style = drawing look. Pick with `"style": "comic-ink"`
  in the plan JSON, per plan or per scene (older plans' `"style":
  "explainer"|"story"` template choice still works; use `"template"`
  alongside a drawing style). Captions stay readable in every style.
  List ids with `node scripts/list.mjs styles`. See
  `demo/styles/styles-part1.png` … `part30.png` and
  `demo/styles/styles-compose.png`.
- **1,051 original shapes** — 117 core shapes plus 934 generated
  family shapes: decorative vector elements placed in the scene,
  behind character/text/captions. Families: geometry (100), stars
  and bursts (80), organic (100), arrows and pointers (70), speech
  bubbles and labels (80), frames and masks (80), lines and patterns
  (110), silhouettes (21) and simple flat icon glyphs — nature (70),
  animals (75), food (75), tech (60), transport/home (65) and
  everyday life (65). Honest limits: parametric families and simple
  flat glyphs, not 934 individually hand-drawn illustrations; frames
  and masks sit behind the scene and do not clip the character or
  cards. Only used shapes are embedded in a plan's HTML. List ids
  with `node scripts/list.mjs shapes`. Pick with
  `"shapes": ["star-burst", "confetti"]` in the plan JSON, per plan
  or per scene (an empty list per scene turns plan shapes off).
  Entries can also be objects: `{ "id": "heart", "position":
  "top-right", "size": "l", "color": "#ff5c8a" }` — positions are
  `auto` (edge/corner slots clear of captions), `top-left`,
  `top-right`, `bottom-left`, `bottom-right`, `left`, `right`, `top`,
  `bottom`, `center-behind`; sizes `xs|s|m|l|xl` or pixels. Shapes
  take the theme accent colours by default and drift gently. See
  `demo/shapes/shapes-part1.png` … `part30.png` and
  `demo/shapes/shapes-compose.png`; test video
  `demo/shapes/shapes-1051-test.mp4`.
- **1,063 original animations** — how everything moves, as a pure
  function of scene time (deterministic frame capture): entrances
  (pop, bounce, elastic, flip, wipe…), exits, emphasis loops
  (heartbeat, jelly, glow pulse…), character motions (hop, dance,
  peek, run across…), text animations (typewriter, word pop, letter
  wave, headline slam, marker circle, count-up, scramble…), scene
  transitions (push, circle/star/heart wipe, blinds, flash…), camera
  moves (Ken Burns, pans, shake, parallax drift) and particle effects
  (confetti, hearts, snow, fireworks, shockwave…). Pick with
  `"animation": "pop-in"` or `"animations": [...]` in the plan JSON,
  per plan or per scene; entries can be objects with `target`
  (`character|character2|headline|card|text|captions|scene|camera|
  effect`), `delay`, `duration` and `easing`. Entrances play at scene
  start, exits at scene end, loops/effects run throughout, transitions
  play at the start of the scene they are set on. Captions are never
  hidden. The 940 generated animations are parametric motion recipes
  (arc/clip entrances, loop waves, character parameters, letter/word
  text generators, transition/camera generators, particle glyph ×
  motion effects), not hand-choreographed one by one; browse with
  `node scripts/list.mjs animations`. See
  `demo/animations/animations-part1.png` … `part54.png` and
  `demo/animations/animations-compose.png`; test video
  `demo/animations/animations-1063-test.mp4`.
- **151 free local voices**, selectable per plan or per scene
  (`node scripts/list.mjs voices`), caption timing from measured
  speech: 54 Kokoro-82M voices (Apache-2.0; American/British English,
  Hindi, Spanish, French, Italian, Brazilian Portuguese, Japanese,
  Mandarin) plus 97 license-audited Piper voices in 36 languages —
  including **Urdu** (Fasih male, Aegis female, MIT), Arabic, Persian,
  German, Russian, Ukrainian and more. Only CC0 / public-domain /
  Unlicense / MIT / Apache-2.0 / CC BY voices are included; 95
  non-commercial, ShareAlike or unclear-license models were excluded
  (audit: `demo/voices/piper-license-audit.md`). Piper models download
  on first use per voice (~15–130 MB) into `~/.cache/openanimate/voices`.
  Samples in `demo/voices/samples/`.
- **1,216 voice characters** (`node scripts/list.mjs voice-characters`):
  original presets over the 151 base voices — base voice + pitch +
  speed + formant + EQ + effect chain + volume, applied with FFmpeg.
  24 families: narrator 84, cartoon 84, accent-world 72, robot-ai 64,
  monster-villain 64, mascot-cute/storyteller/young-cartoon 56 each,
  hero/elder/cheerful/ads/urdu 48 each, royal/pirate/wizard/sports/
  news/teacher/whisper/radio-dj/trailer/grumpy/meditation 40 each.
  Set `"voiceCharacter": "<id>"` per plan or per scene, or
  `"voiceCast": true` to auto-cast 46 core visual characters
  (pip → pip-voice, draco → draco-voice, chef → chef-voice…);
  `"speaker": "character2"` speaks with character2's cast voice.
  Explicit `voice` always wins for the base voice. Honest limit:
  parametric presets, not 1,216 real people; heavy pitch shifts sound
  artificial by design; young-cartoon = pitched adult voice.
  Samples + sampler + test video in `demo/voice-characters/`.
- **1,144 tones** (`node scripts/list.mjs tones`): a modifier layer
  on any voice or voice character — pitch/speed/volume deltas, extra
  EQ/FX, and pause shaping (real silence at commas/periods, Urdu
  punctuation included). 22 families × 52 (happy, sad, excited,
  angry, surprised, scared/horror, loving/romantic, proud, shy,
  curious, calm, energetic, sleepy, whisper, dramatic/epic, funny,
  serious/news, urgent, mysterious/thriller, motivational,
  storybook, meditation), soft→extreme intensities, signature ids
  like `"tone": "happy"`. Set per plan or per scene, or `--tone`;
  combines with `voice`, `voiceCharacter` and `voiceCast`. Honest
  limit: prosody/FX presets — the TTS model is not
  emotion-conditioned, so sad slows/softens but does not cry.
  Sampler + sheet + test video in `demo/tones/`.
- **1,096 control presets + direct controls**
  (`node scripts/list.mjs controls`): named volume/speed/pitch/EQ/
  reverb/pause mixes (16 families — `cinema`, `cave`, `asmr`,
  `trailer`, `tiktok-loud`, `youtube-balanced`,
  `whatsapp-voice-note`, `classroom-speaker`, `phone-call`,
  `chipmunk`, `deep-bass`…) layered after voice character + tone,
  plus direct numbers in the plan, per scene, or via
  `--volume/--speed/--pitch`: `volume` 0–100 (percent of normal),
  `speed` 0.5–2.0, `pitch` −12…+12 semitones, `pause` scale or
  profile name, `bass`/`treble`/`brightness` ±12 dB, `echo`/`reverb`
  0–100, with `*Adjust` delta variants. Direct numbers are absolute
  final values; precedence scene > CLI > plan > preset. Quiet
  presets really land quiet, loud presets louder, peaks limited to
  about −1 dB. Honest limit: extreme pitch/speed is artificial by
  design; reverb is an FFmpeg echo approximation, not convolution.
  Sampler + sheet + test video in `demo/controls/`.
- **1,376 accent presets** (`node scripts/list.mjs accents`): a real
  base voice + prosody/EQ shaping + delivery style (news, story,
  teacher, ads, friendly, formal, energetic, calm, documentary,
  podcast, greeting, kids-story), 41 families from accents actually
  present in the 151 voices — American 112, British 80, Pakistani
  Urdu 64 (native Urdu text), Indian/Japanese/Chinese-accent English,
  Spanish, French, German, Dutch/Flemish, Ukrainian, Russian,
  Arabic, Persian and 25 more. Signature ids: `american`, `british`,
  `pakistani-urdu`, `urdu-news`, `indian-english`, `german-accent`…
  Set per plan or per scene, or `--accent`; explicit `voice` wins for
  the base while accent shaping still applies; each preset states its
  `narrationLanguage`. Honest limit: no Australian/Scottish/Irish/
  Canadian/South-African/Texan accent — no base voice has them, so
  they are not offered. Sampler + sheet + test video in
  `demo/accents/`.
- **38 languages, 1,368 language presets**
  (`node scripts/list.mjs languages`): 36 speak native text — write
  Urdu, Arabic, Persian, Spanish, German, French, Dutch, Ukrainian,
  Russian, Portuguese, Chinese and 25 more in their own script and
  they are spoken natively (Urdu male Fasih + female Aegis, RTL
  captions). Hindi/Japanese are accent-English only; Bengali, Tamil,
  Turkish, Indonesian, Korean, Thai are not supported (no base
  voice). Set `"language": "ur"` per plan/scene or `--language ur`,
  a preset id like `urdu-female`, or `"auto"` to detect the script
  (Latin-script detection is heuristic — set the code explicitly).
  Sampler + sheet + test video in `demo/languages/`.
- **1080×1920 MP4 at 30fps**, loudness-normalized, plus an `.srt` sidecar.
- **Stills QA gate:** inspect one frame per scene before the full render.

## Install

Requirements: Node.js 20+, FFmpeg, ~1.5 GB free disk. No GPU needed.

### Easiest (all tools)

```bash
npx skills add Usman009990/openanimate
```

This auto-detects your installed tools.

> Note on demo assets: to keep the repo download small, only the
> compose sheet + first contact sheet per animation category and the
> voice-system sheets/samplers/test videos are committed. The full
> contact-sheet sets (`…-part2.png` onwards), bulk category test
> renders and per-voice samples referenced above are regenerable
> locally with the `make-sheets` / `make-samples` scripts in each
> `demo/<category>/` folder.

### Manual copy

Copy this folder (the one containing `SKILL.md`) to:

| Tool | Project install | Personal install |
|---|---|---|
| Claude Code | `.claude/skills/openanimate/` | `~/.claude/skills/openanimate/` |
| Codex | `.agents/skills/openanimate/` | `~/.agents/skills/openanimate/` |
| Cursor | `.agents/skills/openanimate/` or `.cursor/skills/openanimate/` | `~/.agents/skills/openanimate/` or `~/.cursor/skills/openanimate/` |
| Antigravity | `.agents/skills/openanimate/` | see note below |

> Antigravity global skill paths differ between its surfaces; the
> workspace install (`.agents/skills/`) is the reliable route.

Then one-time setup inside the skill folder:

```bash
npm install
node scripts/doctor.mjs
```

First render downloads the free Kokoro voice model (~90 MB) and headless
Chrome if missing. After that, everything runs offline.

## Use

In your AI tool, just ask:

> Use the openanimate skill to make a 40-second vertical animated
> explainer video about why sleep matters.

Or run the pipeline yourself with a plan JSON (see `examples/`):

```bash
node scripts/make.mjs examples/explainer-openanimate.json --stills  # QA frames first
node scripts/make.mjs examples/explainer-openanimate.json           # full render
node scripts/qa.mjs openanimate-out/openanimate-animation-by-code.mp4
```

Output lands in `./openanimate-out/`.

## How it works

```
topic → plan JSON (hook → numbered scenes → CTA)
      → Kokoro TTS per sentence chunk, durations measured
      → word/caption timing from real chunk boundaries
      → HTML/CSS/JS scenes, deterministic seek(t) timeline, 1080×1920
      → stills QA → frame render (Chrome capture + FFmpeg; HyperFrames
        CLI is tried first when usable — note it refuses group/world-
        writable browser cache dirs, e.g. on shared VMs, in which case
        the identical HTML renders via the Chrome path automatically)
      → narration muxed, loudness-normalized to −14 LUFS → MP4 + SRT
```

Scenes are plain HTML with a pure `__seek(seconds)` function — open the
generated `composition.html` in a browser and scrub it yourself.

## Honest limits

- Rendering takes **minutes** on a normal laptop (1,350 frames for 45s).
- Caption word timing inside a sentence is interpolated; phrase sync is
  exact, single words can drift a fraction of a second. Short sentences
  keep it tight.
- English Kokoro voices are strongest (af_heart grade A). Kokoro
  narration is phonemized as English, so Kokoro Hindi/Spanish/etc.
  voices speak English in their own accent; Piper voices speak their
  native language/script (Urdu included). Piper quality varies by
  voice and each model downloads on first use; its phonemizer
  (espeak-ng via piper-phonemize-node) is GPL-3.0, an optional separate
  component. Your own narration works via `--audio`.
- No bundled music (copyright-safe by design). Add platform-licensed
  sounds when posting, and label AI content where platforms require it.
- Characters are flat code-drawn SVG mascots with pose/expression swaps —
  charming and consistent, but not frame-by-frame cartoon animation.
- This tool makes videos. It does not promise views or income.

## Roadmap (future, not in v1)

Built-in editing · reverse-engineering helpers for
open-source formats · MCP server wrapping the same scripts.
(Done: characters library — 1,081 original characters; backgrounds
library — 1,050 original backgrounds; designs — 1,050 layouts; themes —
1,050 colour/font themes; styles — 1,056 drawing styles; shapes — 1,051
decorative shape elements; animations — 1,063 entrances/exits/loops/
character motions/text animations/transitions/camera moves/effects
plus callouts, brand reveals, chart-data, caption accents,
background motion and sticker pops. That completes the characters →
backgrounds → designs → themes → styles → shapes → animations
expansion, and the 1,000+ round: every category is now 1,000+
(characters 1,081, backgrounds 1,050, designs 1,050, themes 1,050,
styles 1,056, shapes 1,051, animations 1,063). Voice expansion: 151 real voices (54 Kokoro + 97 license-audited
Piper, Urdu included; plan + per-scene selection) and 1,216 voice
characters (24 families, voiceCast auto-casting), 1,144 tones
(22 families, pause shaping, per-scene emotion on any voice) and
1,096 control presets plus direct volume/speed/pitch/pause/EQ/
reverb controls (16 families, scene > CLI > plan > preset) and
1,376 accent presets (41 families, real base voices only, Urdu
native) and 38 languages with 1,368 language presets (36 native-
text, Hindi/Japanese accent-English, auto script detection, RTL
captions). That completes the voice system: voices → voice
characters → tones → volumes/controls → accents → languages.)

## License

MIT — see `LICENSE`. Third-party components keep their own licenses
(HyperFrames Apache-2.0, Kokoro Apache-2.0, Piper voices per-voice
CC0/public-domain/MIT/Apache-2.0/CC BY with attribution in the
registry, espeak-ng phonemizer GPL-3.0 optional, Puppeteer/Chromium
Apache-2.0/BSD, FFmpeg LGPL/GPL by build). Original character and design;
please don't use existing mascots, logos or copyrighted music in your
videos.
