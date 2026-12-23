# OpenAnimate 🎬

**Free, open-source animation videos from a topic.** Tell your AI coding
tool *"make a 40-second animated video about X"* and get a finished
vertical MP4 — script, voiceover, animation, captions — rendered on your
own computer. No paid APIs, no API keys, no watermarks. Free forever.

Works in **Claude Code, Antigravity, Codex, Cursor** and other tools that
support the open Agent Skills (SKILL.md) format.

📖 **New here? Read the [OpenAnimate Guide v7](OpenAnimate-Guide-v7.pdf)** — beginner setup, templates, reels designs, lip sync, music/SFX, real media, voices, 62 languages, editing, reverse/REA/Sculta, unlimited generation and MCP configs, step by step.


> **Install stays light (v7.0.0):** old demo videos/sheets/samplers and superseded guides were removed from the repo (206 MB). Demo scripts, plans, verify scripts and audits remain — every sheet/video can be regenerated locally. One showcase remains: `demo/ten-steps/ten-steps-showcase.mp4`.

## What you get

- **Two styles:** Explainer/List (big headlines, numbered sections,
  presenter character) and Story (flat illustrated scenes, bold
  word-by-word captions).
- **1,148 video templates** — ready-made recipes across 41 families
  (story/kahani, listicle, explainer, ads, news, motivational,
  educational, comedy, horror, romantic, sports, business, Urdu
  kahani, Urdu motivational, calm reminder, kids, quiz, facts,
  comparison, before/after, biography, history, science, tech review,
  finance tips, health tips, travel, food, gaming, movie review, book
  summary, quote, riddle, dialogue duo, interview, tutorial,
  myth-busting, countdown, ranking, timeline, case study), 28 moods
  each. A template is a tested combination of character, background,
  design, theme, style, animations, voice character, tone, controls,
  accent and language, plus a scene structure (hook → … → CTA) and
  narration guidance — not 1,148 hand-drawn designs, and the narration
  is still written by you/your AI. Use `"template": "urdu-kahani"` in
  a plan or `--template listicle` on the CLI (scene > plan > template
  precedence; legacy `"explainer"`/`"story"` still mean layout only),
  scaffold a starter plan with
  `node scripts/template.mjs urdu-kahani --topic "your topic"`, and
  browse with `node scripts/list.mjs templates [family]`. Demo sheet/videos are regenerable with the demo scripts (not shipped).
- **1,120 Reels Designs** — original short-form design recipes across
  20 families (hook-heavy, listicle, story, facts, quiz, motivational,
  comedy, horror, educational, ads, news, Urdu, kids, sports, business,
  comparison, countdown, quote, tutorial, dialogue), 56 variants each.
  A preset composes a hook title card, caption style (karaoke highlight,
  pop-word, bold centre, bottom bar, typewriter, bounce, outline,
  shadow box, sticker, minimal lower), layout (full-character, split,
  character-corner, text-hero, comparison-split, list-reveal,
  quote-centre, dialogue-split), progress indicator (bar, segments,
  dots, numbers, ring), CTA end card (follow, comment-keyword, save,
  share, part-2, loop, question), a safe-zone profile
  (universal/TikTok/Reels/Shorts), punch-in motion beats and
  theme/style/design/animation defaults. Use `"reelsDesign":
  "listicle-viral"` in a plan or `--reels-design urdu-reel` on the CLI;
  it layers over a template with scene > plan > reels design > template
  precedence, and explicit fields (`hookText`, `captionStyle`,
  `progressStyle`, `ctaStyle`, `ctaKeyword`, `safeZone`, …) override the
  preset. Browse with `node scripts/list.mjs reels-designs [family]`.
  Demo sheet/videos are regenerable with the demo scripts (not shipped). These are design recipes — they do not promise
  views, reach or any algorithm result, and safe zones are conservative
  design approximations (platform interfaces change), not official
  platform specifications.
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
  with `node scripts/list.mjs characters`. Contact sheets are regenerable with the demo scripts (not shipped).
- **Lip sync (cartoon-style, on by default)** — the speaking
  character's mouth moves with the narration: 7 viseme shapes (rest,
  slight, open, wide, round "O", teeth, teeth-on-lip for F/V) driven
  by the real audio energy of the generated voice (pauses = closed
  mouth, every language) plus the letter being spoken (Latin,
  Urdu/Arabic script, Devanagari and kana mapped; other scripts use
  energy-only shapes). In duo scenes only the speaker's mouth moves;
  the listener keeps the expression mouth. Opt out per plan or scene
  with `"lipSync": false`, or on the CLI with `--no-lip-sync`
  (`--lip-sync` forces on). It is cartoon lip sync, not
  phoneme-perfect: Kokoro chunks follow measured phoneme durations
  (Mouth section below), other engines energy + letters/estimates, held ≥100 ms so
  they do not flicker. Beak/bill/snout/frog/lips/fang characters
  animate too: the lower beak/bill/jaw separates by viseme (round =
  narrow tip-gap, teeth/F-V = small chatter, wide = biggest gap with
  tongue), closing in pauses. Sheets + English/Urdu/duo test videos:
  `demo/lip-sync/` and `demo/beak-lip-sync/`.
- **Background music + sound effects (original, synthesized)** —
  **1,040 generated music loops** in 16 moods (happy, calm,
  motivational, horror, romantic, kids, news, ads, storybook, epic,
  funny, urdu-kahani, corporate, lofi, cinematic, mystery; signatures
  like `happy-pop`, `calm-piano`, `horror-dark`, `urdu-kahani`) and
  **1,188 synthesized sound effects** in 44 types (whoosh, pop, ding,
  success, boom, sparkle, applause, thunder, rain, birds, coin,
  heartbeat, riser, magic, powerup…). Everything is composed and
  rendered in code on demand (cached) — no samples, no copyrighted
  tracks, free forever. Template plans already carry a fitting
  default track; override with `"music": "<id>"`, opt out with
  `"music": false`, set `"musicVolume": 22` (default) (plan or scene). The loop
  is seamless, fades in/out, and **ducks under the narration**
  automatically (sidechain), rising again in pauses; the final mix
  is limited to ≤ −1 dBFS so the voice stays clear. Scene SFX cues:
  `"sfx": [{"id": "ding", "at": "word:3"}]` where `at` is `"start"`,
  `"end"`, seconds into the scene, or `"word:n"`; template/reels
  plans get default hook-whoosh / badge-pop / CTA-ding cues
  (`"sfx": false` opts out). CLI: `--music <id>`, `--no-music`,
  `--music-volume`, `--sfx-volume`, `--no-sfx`. Browse:
  `node scripts/list.mjs music [family]`, `node scripts/list.mjs sfx
  [family]`. Honest limit: synthesized loops/effects, not studio
  recordings or real songs; variants are parametric (key/tempo/
  instrumentation/intensity, pitch/duration/intensity), honestly
  labelled. Sheet, samplers, test videos: `demo/music-sfx/`.
- **Real photos + video clips in scenes** — put your own media in any
  scene: `"photo": "path/or/url.jpg"` (Ken Burns zoom/pan motion),
  `"photos": [...]` (timed slideshow with fade/slide/zoom
  transitions), or `"video": "clip.mp4"` (trim with
  `mediaStart`/`mediaEnd`, `mediaLoop`, `mediaSpeed`, and
  `"mediaAudio": "keep"` to keep the clip sound, sidechain-ducked
  under narration like music). **800 media-layout presets**
  (`node scripts/list.mjs media-layouts`: placement background /
  card / inset / split-top / split-bottom / polaroid / circle /
  arch × 10 motions × 8 frames, honestly labelled parametric
  presets; signatures `ken-burns-story`, `video-background`,
  `photo-card`, `polaroid-photo`, `split-character-photo`,
  `slideshow-fade`…) or direct fields `mediaLayout`, `mediaFit`
  (cover/contain/fill), `mediaPosition`, `mediaMotion`,
  `mediaOverlay` (dark/gradient/light readability scrim),
  `mediaCharacter`, `mediaCaption`. Plan fields are defaults for
  every scene; scene wins. CLI: `--photo`, `--video`,
  `--media-layout`. Local files (jpg/png/webp, mp4/webm/mov via
  ffmpeg) or http(s) URLs (downloaded once, cached, size/type
  validated — missing/corrupt media is a clear error, never a
  silent broken render). Character, lip sync, captions, reels
  overlays and music all keep working over media. Honest limits:
  you are responsible for the rights to media you use; large/long
  clips render slower (per-frame seek). Sheet + test videos:
  `demo/media-clips/` (synthetic demo media, generated locally).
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
  `node scripts/list.mjs backgrounds`. Contact/compose sheets are regenerable with the demo scripts (not shipped).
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
  `node scripts/list.mjs designs`. Contact/compose sheets are regenerable with the demo scripts (not shipped).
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
  `node scripts/list.mjs themes`. Sheets are regenerable with the demo scripts (not shipped).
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
  List ids with `node scripts/list.mjs styles`. Sheets are
  regenerable with the demo scripts (not shipped).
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
  Sheets/test video are regenerable with the demo scripts (not shipped).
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
  Sheets/test video are regenerable with the demo scripts (not shipped).
- **255 free local voices** (231 natural incl. 2 original signature blends + 4 Urdu/Hindi signature presets + 24 robotic fallback), selectable per plan or per scene
  (`node scripts/list.mjs voices`), caption timing from measured
  speech: 54 Kokoro-82M voices (Apache-2.0; American/British English,
  Hindi, Spanish, French, Italian, Brazilian Portuguese, Japanese,
  Mandarin) plus 138 license-audited Piper voices in 37 languages —
  including **Urdu** (Fasih male, Aegis female — cards say MIT, licence chain flagged unresolved, see Mouth section), Arabic, Persian,
  German, Russian, Ukrainian, Icelandic (Búi/Salka/Steinn/Ugla, Talrómur CC BY 4.0) and more — plus 30 missing-languages
  voices: Hindi, Bengali, Tamil, Marathi, Gujarati, Punjabi, Malayalam,
  Kannada, Odia and Assamese female+male (Indic Tiny TTS, CC-BY-4.0
  acoustic + MIT Vocos), Turkish 9 voices (Enpe AI TTS, Apache-2.0)
  and Galician male Brais (Proxecto Nós, Apache-2.0/CC BY 4.0).
  Only CC0 / public-domain / Unlicense / MIT / Apache-2.0 / CC BY
  natural voices are included; non-commercial, ShareAlike or
  unclear-license models were excluded (audits:
  `demo/voices/piper-license-audit.md`,
  `demo/languages-missing/audit.md`, `demo/hindi-japanese-native/audit.md`, `demo/zubaanen-accents-2/audit.md`). Models download on first use
  (~15–132 MB) into `~/.cache/openanimate/voices`. Samples in
  `demo/voices/samples/`, `demo/languages-missing/samples/` and
  `demo/hindi-japanese-native/clips/`.
- **Robotic fallback voices (24)** for 12 languages with no
  license-safe natural voice: Indonesian, Korean, Thai, Malay,
  Sindhi, Sinhala, Swahili, Amharic, Catalan, Irish, Hebrew and
  Kurdish (Kurmanji), two variants each (`espeak-<code>` +
  `espeak-<code>-female`, the female one a pitch/formant variant, not
  a real female speaker). These are eSpeak NG **formant synthesis —
  robotic, not natural human speech**, and every voice/preset/language
  is labelled `quality: "robotic-fallback"` so they are never mistaken
  for real speakers. Intelligibility varies (Thai phonemes are rough;
  unvocalized Hebrew comes out consonant-heavy). The synthesizer
  (`@spelling-creator/spellophone`, eSpeak NG 1.52.0 WASM,
  GPL-3.0-or-later) is an **optional npm component, never bundled**
  into this MIT repo — same pattern as the Piper phonemizer — and
  needs **Node 24+** (the core stays Node 20+; older Node gets a clear
  error only if a robotic voice is used). Filipino, Pashto, Hausa and
  Yoruba have no eSpeak voice either and stay unsupported. Sampler +
  sheet + test video in `demo/espeak-robotic/`.
- **1,216 voice characters** (`node scripts/list.mjs voice-characters`):
  original presets over the base voices — base voice + pitch +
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
- **Voice quality chain** (overhaul 2026-12-19): every narration chunk
  — plain or preset — passes one clean speech master: soxr resample
  to 48 kHz, gentle high-pass/de-ess/presence, soft compression,
  measured linear gain to a consistent loudness (loudnorm is used
  only as a meter, never as a dynamic processor, so no pumping), and
  a true-peak limiter; the final mix adds only a small capped linear
  gain and encodes AAC at 192 kbps. Rounds 2-3 de-box the sound
  (voices measured boxy: heavy 250-700 Hz, weak presence, no air
  above the 22-24 kHz source cutoff): mud/box/honk dips, presence,
  air shelf + exciter, gentler compression. Round 3 makes the
  correction **adaptive per chunk** — the raw spectrum is measured
  and dark/boxy voices (e.g. Urdu Fasih) get stronger box cut,
  presence, air and a parallel-clarity blend than bright voices,
  so neither stays packed nor turns harsh — and the final mix
  opens the mono voice with stereo width + faint early reflections
  (`"voiceSpace": "studio"|"natural"|"wide"`, plan field,
  `--voice-space` CLI, MCP `voiceSpace`; default `natural` (phone-safe; `wide` opt-in),
  mono-compatible: the side signal cancels in mono fold-down). Clean-voice default (2026-12-20): templates no longer auto-stack tone+controls shaping, and an explicit plan `voice` gets no template character/accent shaping — dramatic/cinema shaping is opt-in via explicit `tone`/`controls`. Music defaults to volume 22 with stronger ducking, SFX to 50. Shaping layers no longer stack
  without limit: accent/language choose the base voice without
  re-shaping a character preset, tone/controls deltas are damped when
  stacked, and at most two EQ blocks + one character effect ever
  reach the audio. Voices carry honest **quality tiers** in
  `node scripts/list.mjs voices` — `studio` (4), `good` (194),
  `basic` (24, audibly synthetic; explicit use only, never a
  default), `robotic` (24) — and character/template/language
  defaults use the best tier available. Optional
  `OPENANIMATE_KOKORO_DTYPE=fp16` uses higher-precision Kokoro
  weights (~163 MB first download vs ~92 MB q8; measured presence
  +0.6 dB / air +0.5 dB and faster synthesis — the quality sweet
  spot; fp32 measured no better than fp16). Honest limit: free local TTS
  still will not equal paid studio voices (e.g. ElevenLabs); Kokoro
  studio-tier voices come closest, Piper quality varies by voice,
  and the robotic fallback stays robotic by design. A/B samplers (round 1 + round 2 de-box) +
  measurements in `demo/voice-quality/`. De-boxing opens the sound
  but cannot add a true studio room to small-model TTS sources.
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
- **2,440 accent presets** (`node scripts/list.mjs accents`): a real
  base voice + prosody/EQ shaping + delivery style (news, story,
  teacher, ads, friendly, formal, energetic, calm, documentary,
  podcast, greeting, kids-story), 80 families from accents actually
  present in the voice registry — American 112, British 80, Pakistani
  Urdu 64 (native Urdu text), Australian 64, Scottish/Irish/Canadian/
  Turkish 48 each, South African/Southern US/Hindi-native/Japanese-native 40 each, Bengali/Tamil/
  Northern Irish/Indian-native/New York/Northern English/Icelandic 32 each,
  Marathi/Gujarati/Punjabi/Malayalam/Kannada/Odia/Assamese 24 each,
  Welsh-English/New Zealand/Southern English/Galician 16 each, plus
  Indian/Japanese/
  Chinese-accent English, Spanish, French, German, Dutch/Flemish,
  Ukrainian, Russian, Arabic, Persian and more. Signature ids:
  `american`, `british`, `scottish`, `irish`, `australian`,
  `canadian`, `south-african`, `new-york`, `southern-us`,
  `pakistani-urdu`, `urdu-news`, `indian-english`, `german-accent`…
  Set per plan or per scene, or `--accent`; explicit `voice` wins for
  the base while accent shaping still applies; each preset states its
  `narrationLanguage`. Plus 12 robotic-fallback families (16 each:
  `indonesian-robotic`, `korean-robotic`, … `kurdish-robotic`) over the
  eSpeak voices — robotic formant synthesis, labelled
  `quality: "robotic-fallback"`, not natural accents. Honest limit:
  still no Texan (Southern US is NC/Alabama/Tennessee) and no Cockney
  — no documented license-safe speaker was found, so they are not
  faked. Audit:
  `demo/accents-missing/audit.md`; sampler + sheet in
  `demo/accents-missing/`, earlier sampler in `demo/accents/`.
- **62 languages, 2,080 language presets**
  (`node scripts/list.mjs languages`): **50 natural native + 12
  robotic-fallback** (never "62 native"). The 50 natural languages
  speak native text — write
  Urdu, Bengali, Tamil, Turkish, Marathi, Gujarati, Punjabi,
  Malayalam, Kannada, Odia, Assamese, Galician, Icelandic, Arabic, Persian,
  Spanish, German and 33 more in their own script and they are
  spoken natively (Urdu male Fasih + female Aegis, RTL captions).
  Hindi (Devanagari, Indic Tiny) and Japanese (kana/kanji, Kokoro
  voices + kuromoji dictionary readings; flat pitch accent) included;
  English text on their Kokoro voices stays accent-English.
  Urdu/Hindi pronunciation layer: known words are respelled for the
  voice engine only (tashkeel/dictionary, captions keep original
  text) — e.g. السلام علیکم (full "Assalam-o-Alaikum"), حذیفہ,
  شکریہ, صاف; Hindi नमस्ते respelled too (female voice gets a
  stronger per-voice split than male). Per-voice overrides
  (`ur@<voice-id>` / `hi@<voice-id>` sections) give weaker models
  (Urdu female Aegis, Hindi female) stronger explicit forms. Dictionary is
  user-extensible (`scripts/lib/pronunciation-dictionary.json`,
  `OPENANIMATE_PRONUNCIATION_DICT` merges your file,
  `OPENANIMATE_PRONUNCIATION=off` disables). Honest limit: unseen
  words can still be mispronounced by the free voices; A/B samples
  in `demo/pronunciation/` need a human ear-check (no local ASR).
  Indonesian, Korean, Thai, Malay, Sindhi, Sinhala, Swahili,
  Amharic, Catalan, Irish, Hebrew and Kurdish (Kurmanji) speak native
  text through the **robotic fallback** voices above (no license-safe
  small natural voice exists for them in two audits — see
  `demo/zubaanen-accents-2/audit.md` — so robotic beats silence, and
  the build warns when a robotic preset is chosen). Filipino, Pashto,
  Hausa and Yoruba are still not supported (no eSpeak voice either). Set `"language": "ur"` per
  plan/scene or `--language ur`,
  a preset id like `urdu-female`, or `"auto"` to detect the script
  (Latin-script detection is heuristic — set the code explicitly).
  Sampler + sheet + test video in `demo/languages/`.
- **1080×1920 MP4 at 30fps**, loudness-normalized, plus an `.srt` sidecar.
- **Stills QA gate:** inspect one frame per scene before the full render.

## Install

Requirements: Node.js 20+, FFmpeg, ~1.5 GB free disk. No GPU needed.

### Easiest (all tools)

```bash
npx skills add HUZ41F4M3M0N/openanimate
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
# Or start from one of 1,148 templates:
node scripts/list.mjs templates urdu-kahani
node scripts/template.mjs urdu-kahani --topic "ایک چھوٹی چڑیا" --out plan.json
node scripts/make.mjs plan.json   # after replacing the [placeholder] narration
# Or layer a Reels Design over any plan/template:
node scripts/list.mjs reels-designs urdu-reel
node scripts/make.mjs plan.json --reels-design listicle-viral
```

Output lands in `./openanimate-out/`.

## MCP Version (use OpenAnimate as tools)

OpenAnimate also runs as a local [MCP](https://modelcontextprotocol.io)
server, so AI tools can call it directly as tools instead of shelling
out to scripts. Free/open-source, no API keys, no hosting — stdio
transport, everything renders on your own computer.

**23 tools:** `openanimate_list_categories` (19 libraries, 20,983
presets), `openanimate_search_presets`, `openanimate_get_preset`,
`openanimate_scaffold_plan`, `openanimate_validate_plan`,
`openanimate_create_video` (plan JSON, or topic + template + scenes →
1080×1920 MP4 + captions, with progress notifications),
`openanimate_text_to_speech` (255 voices, 62 languages → local `.wav`),
`openanimate_edit_video`, `openanimate_reverse_engineer`
(reference style/structure → original plan), `openanimate_sculta`
(Sculta 3D preset/recipe → looping clip + scene snippet),
`openanimate_sculta3d` (ORIGINAL Sculta example/script → GLB +
studio views clip + scene snippet), `openanimate_generate_video`
(prompt/message/voice/reference/rea →
unlimited-length video), `openanimate_rea`
(official REA evidence → original explainer plan),
`openanimate_eyes` (see a video frame by frame: every-frame scan +
keyframe contact sheets, host-AI or local MiniCPM-V understanding),
`openanimate_ears` (hear speech: Urdu/Hindi/English transcript +
word timestamps + SRT/VTT via whisper.cpp), `openanimate_brain`, `openanimate_real_sounds`, `openanimate_roman_urdu`, `openanimate_graphics_keywords`, `openanimate_polyhaven`,
`openanimate_unirig` (UniRig auto-rigging recipe/check, external GPU/Colab),
`openanimate_motion_director` (shot plan/audit/cue sheet/checklist),
`openanimate_doctor`.

Setup: `npm install` once in this folder, then add to your tool
(replace `/path/to/openanimate` with the real path). Full beginner
steps and every config: [`mcp/README.md`](mcp/README.md).

Claude Code (`.mcp.json`), Cursor (`.cursor/mcp.json`), Claude Desktop
(`claude_desktop_config.json`), Antigravity (`mcp_config.json`):

```json
{
  "mcpServers": {
    "openanimate": {
      "command": "node",
      "args": ["/path/to/openanimate/mcp/server.mjs"]
    }
  }
}
```

VS Code (`.vscode/mcp.json`, note `servers` not `mcpServers`):

```json
{
  "servers": {
    "openanimate": {
      "type": "stdio",
      "command": "node",
      "args": ["/path/to/openanimate/mcp/server.mjs"]
    }
  }
}
```

Codex (`~/.codex/config.toml`):

```toml
[mcp_servers.openanimate]
command = "node"
args = ["/path/to/openanimate/mcp/server.mjs"]
```

No clone? `"command": "npx", "args": ["-y",
"--package=github:HUZ41F4M3M0N/openanimate", "openanimate-mcp"]` works,
but the first run installs hundreds of MB of dependencies and can time
out in some tools — the local clone is the reliable route. Rendering
takes minutes; give `create_video` a generous client tool timeout.
Live protocol test + rendered proof: `demo/mcp/`
(`node demo/mcp/test-mcp.mjs`).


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
  narration is phonemized as English, so Kokoro Spanish/French/etc.
  voices speak English in their own accent (Japanese Kokoro voices
  speak native kana/kanji via kuromoji readings, flat pitch accent;
  Hindi native uses Indic Tiny Devanagari voices, digits/Latin words
  dropped — write numbers as words, romanised Hindi unsupported);
  Piper voices speak their native language/script (Urdu included). Piper quality varies by
  voice and each model downloads on first use; its phonemizer
  (espeak-ng via piper-phonemize-node) is GPL-3.0, an optional separate
  component. Your own narration works via `--audio`.
- 12 languages (Indonesian, Korean, Thai, Malay, Sindhi, Sinhala,
  Swahili, Amharic, Catalan, Irish, Hebrew, Kurdish Kurmanji) have
  only a **robotic fallback** voice (eSpeak NG formant synthesis):
  intelligible to varying degrees, clearly not a natural speaker —
  Thai phonemes are rough and unvocalized Hebrew is consonant-heavy.
  Filipino, Pashto, Hausa and Yoruba remain unsupported, as do Texan
  and Cockney accents. Robotic voices need Node 24+ and the optional
  GPL-3.0-or-later spellophone package (installed by npm, not bundled).
- Music and SFX are synthesized locally (no samples or copyrighted
  tracks) — parametric presets, not studio recordings. Label AI
  content where platforms require it.
- Characters are flat code-drawn SVG mascots with pose/expression swaps
  and cartoon lip sync (energy + letter driven visemes, on by
  default, `"lipSync": false` to opt out) — charming and consistent,
  but not frame-by-frame cartoon animation and not phoneme-perfect
  lip sync.
- Real media: you are responsible for the rights to photos/clips you
  put in scenes. Remote media downloads once into a local cache;
  large or long clips render slower.
- This tool makes videos. It does not promise views or income.

## Roadmap (future, not in v1)

Built-in editing · reverse-engineering helpers for
open-source formats. (Done: MCP server wrapping the same
scripts — 23 tools over local stdio, see "MCP Version" above and
`mcp/README.md`.)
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
styles 1,056, shapes 1,051, animations 1,063). Voice expansion: 255 voices (54 Kokoro + 2 signature blends + 4 Urdu/Hindi signature presets + 138 license-audited Piper + 30
missing-languages voices + 3 Hindi/Urdu Step-2 CPU voices + 24 eSpeak robotic-fallback, Urdu included; plan + per-scene selection) and 1,216 voice
characters (24 families, voiceCast auto-casting), 1,144 tones
(22 families, pause shaping, per-scene emotion on any voice) and
1,096 control presets plus direct volume/speed/pitch/pause/EQ/
reverb controls (16 families, scene > CLI > plan > preset) and
2,440 accent presets (80 families, real base voices plus 12 robotic-
fallback families, Urdu native) and 62 languages with 2,080 language
presets (50 natural native-text incl. Bengali/Tamil/Turkish/Galician/
Hindi/Japanese + 12 robotic-fallback, auto script detection, RTL
captions). That completes the voice system: voices → voice
characters → tones → volumes/controls → accents → languages.
Templates: 1,148 recipes in 41 families composed from all of the
above, with scaffold plans and narration guidance. Reels Designs:
1,120 short-form design recipes in 20 families — hook cards, caption
styles, layouts, progress indicators, CTA end cards, safe zones and
punch-in beats layered over templates.)

## License

MIT — see `LICENSE`. Third-party components keep their own licenses
(HyperFrames Apache-2.0, Kokoro Apache-2.0, Piper voices per-voice
CC0/public-domain/MIT/Apache-2.0/CC BY with attribution in the
registry, Indic Tiny TTS incl. Hindi CC-BY-4.0 (acoustic, trained on
AI4Bharat Rasa CC-BY-4.0 — credit model + Rasa) / MIT Vocos, Enpe AI Turkish Apache-2.0,
Proxecto Nós Galician Apache-2.0/CC BY 4.0, Japanese voices
jf_gongitsune/jf_nezumi/jf_tebukuro/jm_kumo from Koniwa "tnc" data
CC BY 3.0, kuromoji Apache-2.0 with IPADIC dictionary data
(mecab-ipadic-2.7.0-20070801, Copyright 2000-2003 Nara Institute of
Science and Technology; use/reproduction/distribution permitted with
this notice; large portions originate from ICOT Free Software —
no warranty), espeak-ng phonemizer
GPL-3.0 optional, eSpeak NG robotic fallback synthesizer
(@spelling-creator/spellophone) GPL-3.0-or-later optional component —
installed by npm as a separate component, never bundled/vendored in
this MIT repo, and the MIT core works without it; generated audio is
your output — Puppeteer/Chromium
Apache-2.0/BSD, FFmpeg LGPL/GPL by build). Original character and design;
please don't use existing mascots, logos or copyrighted music in your
videos.

## Built-in editing

Edit a finished video without re-rendering everything. The plan is
the project; an edit is a list of ops applied to it, and rendering is
incremental: each scene's narration audio and silent video segment
are cached by content hash, so only changed scenes re-synthesize /
re-render. Unchanged scenes are reused byte-for-byte.

```bash
# First run through the editing cache (populates it):
node scripts/edit.mjs plan.json
# Then edits are fast — only what changed re-renders:
node scripts/edit.mjs plan.json --set 2.headline="New headline" --set 2.character=hoot
node scripts/edit.mjs plan.json --move 3:1 --trim 0.5:12
node scripts/edit.mjs plan.json --ops ops.json --plan-out edited.json
node scripts/edit.mjs --help
```

11 ops (scene numbers 1-based): `set-scene` (headline, sub,
narration, character, background, theme, style, design, photo,
video, voice, voiceCharacter, tone, ...), `set-plan` (music,
musicVolume, voice, ...), `move`, `reorder`, `remove`, `duplicate`,
`insert`, `split`, `merge`, `hold` (seconds held after narration),
`trim` (final video start/end). MCP: `openanimate_edit_video`.

Measured: 4-scene demo first render 489 frames; cached re-render
0 frames (~5s); one-scene text edit 123/489 frames (video cache 3/4,
audio 4/4); narration edit re-speaks only that scene (audio 3/4).
Demo + verify: `demo/editing/`.

Honest limits: renders done through `make.mjs` do not populate the
editing cache — run the plan through `edit.mjs` once first. Music/SFX
changes only remix audio (no frame re-render); a global theme/style
change re-renders every scene; moving a scene re-renders it (progress
bar/badges depend on position); trim re-encodes the final mix for a
frame-accurate cut. Cache lives in `~/.cache/openanimate/editing`
(override `OPENANIMATE_EDIT_CACHE` or `--cache`).

## Reverse engineering (reference style -> original video)

Give OpenAnimate a reference video or image and it measures the
**structure and style only** — scene count/durations and pacing,
dominant colour palette, brightness/saturation, caption-region text
band, subject placement, audio energy/silence — then maps those
measurements to the closest OpenAnimate presets (template, reels
design, theme, caption/hook style, layout, music) with a confidence
and a plain reason for each, and scaffolds an **original** plan for
your own topic in that style.

```bash
node scripts/reverse.mjs reference.mp4 --topic "watering houseplants"
# writes openanimate-out/reverse-reference/{analysis.json,report.md,plan.json}
node scripts/make.mjs openanimate-out/reverse-reference/plan.json
node scripts/reverse.mjs --help
```

MCP: `openanimate_reverse_engineer` (referenceFile + topic).

**Guardrail:** no frames, audio, exact text, characters or logos are
extracted or copied from the reference — style/structure inspiration
only, and the generated video is original work with your own words and
OpenAnimate's own characters. **Honest limits:** this is measurement
heuristics, not understanding. Narration/speech text is not extracted by reverse itself
(Ears can transcribe it separately: `node scripts/ears.mjs ref.mp4`), exact fonts/brands/characters
cannot be identified, and palette/scene/caption detection is
approximate on busy footage. It is a style approximation, not a clone.
Demo + verify: `demo/reverse/`.

## Eyes (see visuals frame by frame)

OpenAnimate can look at a video — a reference you give it, or a video
it created itself — in two honest layers. **Every frame** is decoded
and measured deterministically (scene cuts, black/freeze/flash runs,
brightness, frame-diff, caption-band changes). Then selected
**keyframes** (scene cuts + caption changes + 1fps floor, deduplicated)
become timestamped contact sheets + full-size frames that get
understood: by your host AI tool itself in `host` mode (Claude Code /
Cursor can see images — zero download), or locally by **MiniCPM-V 4.6**
(Apache-2.0 code and weights) via **llama.cpp** (MIT) in `local` mode —
an external companion downloaded once (~1.6 GB) into
`~/.cache/openanimate/eyes`, never bundled into this MIT skill.

```bash
node scripts/eyes.mjs reference.mp4                    # host mode
node scripts/eyes.mjs out/my-video.mp4 --purpose self-qa --mode both
node scripts/eyes.mjs reference.mp4 --drill 4:7        # dense re-sample
node scripts/eyes.mjs --download                       # local model once
node scripts/eyes.mjs --check
# writes openanimate-out/eyes-<name>/{analysis.json,report.md,
#   host-prompt.md,contact-sheet-*.jpg,keyframes/}
```

MCP: `openanimate_eyes` (no args = companion check). Env overrides:
`OPENANIMATE_EYES_BIN`, `OPENANIMATE_EYES_MODEL`,
`OPENANIMATE_EYES_MMPROJ`, `OPENANIMATE_EYES_CACHE`. Doctor reports
local-vision availability; host mode never needs it.

**Honest limits:** no free local model watches every frame at 30fps on
a modest CPU (900 frames for a 30s reel = 1-3 hours), so every frame
gets deterministic checks and AI understanding covers keyframes
(measured on the dev VM: ~60-70s per
9-frame contact sheet, ~2.5 min for a 17-22s video in local mode;
host mode is seconds). Model output is an **AI-guess** with
timestamps — small models hallucinate counts, small text and
causality. Urdu Nastaliq reading is unverified. Contact sheets shrink
frames 9-to-1 (story/layout overview; small caption text needs the
full-size keyframes). Self-QA separates deterministic facts (black /
frozen / flash frames, cut timing) from model opinion. Keyframe /
contact-sheet / drill-down ideas are inspired by the MIT
claude-video and claude-real-video tools; the code here is original.
Demo + verify: `demo/eyes/`.

## Ears (hear speech, get text + word timestamps)

OpenAnimate can listen to a voice recording or a reference video's
narration and turn speech into text with **word timestamps**, SRT/VTT
captions and JSON — Urdu, Hindi and English. Engine: **whisper.cpp**
(MIT code AND MIT weights) + **Silero VAD** (MIT), an external
companion built/downloaded once into `~/.cache/openanimate/ears`,
never bundled into this MIT skill. No paid API, no key, CPU only.

```bash
node scripts/ears.mjs --download                 # once: build + model
node scripts/ears.mjs recording.wav --language ur
node scripts/ears.mjs reference.mp4 --language en --model turbo
node scripts/ears.mjs --check
# writes openanimate-out/ears-<name>/{transcript.txt,captions.srt,
#   captions.vtt,transcript.json,report.md}
```

Language `ur|hi|en` is **forced** (script included); `auto` can return
Urdu speech in Devanagari script, so pass the language when you know
it. Models: `small` q5_1 (~190 MB) or `turbo` large-v3-turbo q5_0
(~574 MB, quality). Urdu/Hindi use turbo by default when it is
downloaded (`--download --model turbo` once), else small with a
warning; English/auto use small. A native-script bias prompt
(names/greetings/common words, `--no-bias` to disable) plus a
conservative correction dictionary for known error patterns
(السلام علیکم/حذیفہ/شکریہ, नमस्ते/हुज़ैफ़ा/धन्यवाद; `--no-correct`
to disable, raw text + corrections kept in JSON) improve both
languages equally. Low-confidence words are flagged, and a
Roman draft is written to `transcript-roman.txt`. The generate voice route uses
Ears automatically: `--voice recording.wav` without `--transcript`
now gets draft auto-captions when the companion is installed
(`--no-transcribe` opts out; headline-only fallback otherwise, never
faked). Eyes can include the narration transcript with
`--ears ur|hi|en|auto`. MCP: `openanimate_ears` (no args = companion
check). Env overrides: `OPENANIMATE_EARS_BIN`, `OPENANIMATE_EARS_MODEL`,
`OPENANIMATE_EARS_VAD_MODEL`, `OPENANIMATE_EARS_CACHE`.

**Honest limits:** Urdu/Hindi transcription is **draft quality**
(published FLEURS tests put large models at ~22-32% word error; small
is worse) — correct it before publishing captions. Measured on the
dev VM: ~19s per short clip with the small model (mostly model load;
17s reference narration ~30s), turbo ~87s for a 3s clip — quality
costs real time on a modest CPU; longer audio scales better. Word timestamps are DTW alignment:
caption-grade, not frame-exact. Roman output is dictionary-grade
reverse transliteration (vowels can drop) — native script is the
truth. No
speaker labels. Building the companion needs cmake + a C++ compiler
once (no official Linux binary); or set `OPENANIMATE_EARS_BIN` to your
own whisper-cli. Demo + verify: `demo/ears/`.

## Mouth (signature voice + phoneme-timed lip sync)

Two original **signature voices** give a channel one consistent
narrator identity, made by blending Kokoro style vectors
(Apache-2.0 code + weights; no real person cloned or imitated):
`signature-female` "Noor" (af_heart 50% + af_bella 30% + bf_emma 20%)
and `signature-male` "Rayan" (am_fenrir 45% + am_puck 30% +
am_michael 25%). Recipes are frozen in the voice registry, synthesis
is deterministic (same line = identical audio, verified), and they
work everywhere other voices do: plan/scene `"voice"`, CLI, MCP TTS,
`node scripts/list.mjs voices signature`.

Kokoro synthesis now runs through the Apache-2.0 **timestamped ONNX
export** (onnx-community/Kokoro-82M-v1.0-ONNX-timestamped, ~92 MB
quantized, downloads once to `~/.cache/openanimate/mouth`, never
bundled), which returns measured per-phoneme durations. Lip sync maps
timed phonemes to an internal 15-viseme set with coarticulation
dominance blending, M/B/P closure anticipation and W/U rounding
anticipation, rendered through the existing 7 mouth shapes + jaw
openness (beak/bill/snout/frog/fang jaws included). Piper voices get
**estimated** phoneme timings (class weights scaled to measured
duration, labelled estimated in the `.phonemes.json` sidecar) because
Piper does not expose its duration predictor. Recorded audio keeps
the energy+letter track (Ears word timestamps feed it). Rhubarb Lip
Sync (MIT) remains an optional external validator for recorded
audio; it is not required and not bundled.

Step 2 (2026-12-22) adds **Urdu + Hindi signature voices, equal
importance**: `signature-ur-female` "Noor Urdu", `signature-ur-male`
"Rayan Urdu", `signature-hi-female` "Noor Hindi", `signature-hi-male`
"Rayan Hindi". No licence-clean Urdu/Hindi model exposes style
vectors to blend, so these are honestly **frozen signature presets**
— fixed base voice (Urdu: Piper Aegis/Fasih; Hindi: Indic Tiny
CC-BY-4.0) + fixed pitch/speed/EQ/formant recipe, same recipe per
persona across languages. Not a new trained voice, not a clone, and
not literally the same speaker across languages. The Roman
Urdu/Hindi generate route defaults to them (Rayan Urdu / Noor
Hindi). Demo + A/B sampler: `demo/signature-hindustani/`.

### Hindi + Urdu voices expansion (Step 2, 2026-12-23)

New **working CPU voices** (in the 255, model downloads on first use,
nothing bundled): `nawa-ur-female` + `nawa-ur-male` (Nawa-TTS, MIT,
Mahwiz Khalil — licence verified live 2026-12-23 on the HF card +
GitHub LICENSE; ~12 MB ONNX fp16) and `matcha-ur` (Urdu Matcha-TTS,
Apache-2.0, AhsanTalal; training data CC-BY-4.0; ~64 MB). Kokoro
Hindi `hf_alpha`/`hf_beta`/`hm_omega`/`hm_psi` now speak **native
Devanagari** via espeak-ng `hi` G2P (piper-phonemize-node optional
component), not only Hindi-accented English. Urdu working real voices:
2 → 5 (plus 2 signature presets). Hindi working native: Indic Tiny
F/M + Kokoro 4 native.

**Companion artists (link-only, NOT counted as working):** 19 further
licence-clean Hindi/Urdu voice artists whose models are 3B-class or
gated — Indic-Speak Kavya/Suhani/Amit + Saba/Zaid with 14 expression
styles (conditional Indic Open Model License, gated), Veena 4 Hindi
(Apache-2.0), Svara Hindi F/M with emotion tags (Apache-2.0), Indic
Parler-TTS Rohit/Divya/Aman/Rani (Apache-2.0, gated), IIT Madras
FastSpeech2 Hindi/Urdu F/M (CC-BY-4.0, old ESPnet stack). Catalogue +
per-voice GPU recipe: `node scripts/voices-hindustani.mjs list`.
Selecting a companion id in a plan errors with its recipe instead of
silently changing voice. Rejected as non-commercial/no-grant: Piper
Hindi, XTTS-v2, Meta MMS, F5 base, Sooktam-2, edge-tts/Azure/Google,
no-licence fine-tunes. Demo + verify: `demo/voices-hindustani/`.

### Hindi + Urdu variations, expressions, accents (Step 3, 2026-12-23)

**390 working recipe presets** over the 15 working Hindi/Urdu base
voices (Hindi 8, Urdu 7): **10 expressions** (khush, udaas, ghussa,
hairan, phusphusahat, elaan, kahani, khabar, bachon-wali, daraoni)
x 15 = 150, **6 accent flavours** (karachi, lahore-punjabi-urdu,
delhi, mumbai, lucknowi, hyderabadi andaaz) = 60 applicable
presets, **12 character/age variations** (narrator, dost, ustad,
villain, hero, heroine, bacha, bachi, dada, dadi-nani, reporter,
salesman) x 15 = 180. Plan/scene fields: `voiceExpression`,
`accentFlavour`, `voiceVariation` (plan aliases `expression`,
`accent`, `variation`; scene `expression` stays the visual face).
CLI: `--voice-expression`, `--accent-flavour`, `--voice-variation`.
Catalogue: `node scripts/voices-hindustani.mjs expressions|accents|variations [hi|ur]`.
Companion trained styles (Indic-Speak 14 styles, Svara emotion
tags, Parler description variations) are wired as **84 link-only
expression combos**, never counted as working.

**Honest limits:** these are prosody/EQ/FX **recipe presets, not
trained emotion or accent models** — khush brightens/quickens (no
laughter), udaas slows/softens (no crying), andaaz flavours are
prosody + synth-only pronunciation respelling hints, not native
Karachi/Delhi/Hyderabadi speakers; bacha/bachi are pitch recipes,
not real child voices. Captions keep original narration.
Demo + A/B sampler + verify: `demo/voice-expressions/`.

**Honest limits:** cartoon lip sync, not phoneme-perfect; rendered
shapes are still 7 + jaw, the 15-viseme set is internal. English
signature voices are true style-vector blends; Urdu/Hindi signature
voices are frozen presets over existing base speakers (above). **Urdu Fasih/Aegis licence chain is
flagged unresolved** (cards say MIT; warm-start/distillation lineage
unreconciled — see `demo/mouth/audit.md`); do not call them clean MIT
bundle material until documented. Demo + verify: `demo/mouth/`.

## Official REA linked (Reverse Engineer Anything)

[REA](https://github.com/morluto/rea) (MIT, npm `rea-agents`) is the
official reverse-engineering tool for apps, games, websites and
binaries. OpenAnimate links it as an **external free tool**
(`npx -y rea-agents`, first run downloads it; agent setup:
`npx rea-agents setup`; `OPENANIMATE_REA_BIN` for a local binary) and
turns its evidence into an **original explainer video**: the question,
what REA measured, how it fits together, honest limits, build your own.

```bash
node scripts/rea.mjs path/to/app-or-video --question "how does X work?"
# writes analysis.json + plan.json + report.md, then:
node scripts/make.mjs plan.json
# or one step (analysis + render):
node scripts/generate.mjs --rea reference.mp4 --question "how is it structured?"
```

Plan field: `"rea": {"target": "path", "question": "...", "kind": "auto"}`
(plan or scene level, validated). MCP: `openanimate_rea` (14th tool;
no args = engine check). Doctor reports REA availability.

**Lawful use only:** analyze software you own or are authorized to
examine (research, education, interoperability, preservation). Never
copy copyrighted assets, code, exact text, characters or logos into
videos — explain structure/behaviour, build original.

**Honest limits (verified live, rea-agents 7.2.0):** JS/Electron app
folders and ASAR analyze with no extra providers
(`analyze-javascript-application`). Native decompilation needs a
provider — Ghidra (free), Hopper/IDA/JEB (commercial, your own
licence) — OpenAnimate installs none of them. **REA cannot analyze
video content** (`inspect-artifact` rejects MP4 as an unsupported
binary format): a reference-video target combines real REA
byte-entropy evidence with OpenAnimate's own video reverse
(scenes/palette/captions), labelled as such in every report.
Demo + verify: `demo/rea/` (reference video -> proof video).

## Sculta 3D (local editor companion)

Note: this `"sculta"` field is our small local editor companion.
For the ORIGINAL Sculta engine (wrong-nebula/sculta) use
`"sculta3d"` — see "Original Sculta" below.

Sculta (local editor) is OpenAnimate's free
3D companion: simple sculpted meshes (primitives + brushes) rendered
by its own small software renderer. **It is not Blender** and not
photoreal — think clean shaded 3D objects that turn, bounce and spin
inside your animated video. Sculta is a **separate free tool, not
bundled yet**: install/clone it next to OpenAnimate (`../sculta`) or
set `OPENANIMATE_SCULTA_PATH` to its folder. Scenes without
`"sculta"` never need it; a plan that uses it without Sculta
installed fails with a clear error (check with
`node scripts/doctor.mjs`).

```json
{ "narration": "...", "headline": "Meet the robot",
  "sculta": { "preset": "robot-head", "animation": "turntable" } }
{ "narration": "...",
  "sculta": { "recipe": { "objects": [
      { "primitive": "sphere", "material": { "color": "#ff8855" },
        "brushes": [{ "type": "inflate", "center": [0, 1, 0], "radius": 0.8 }] } ] },
    "animation": "bounce", "placement": "background" } }
{ "narration": "...", "sculta": { "recipe": "my-scene.json" } }
```

Presets: `robot-head`, `mascot-blob`, `rocket`, `tree`, `house`,
`trophy`. Animations: `turntable`, `bounce`, `spin`, `none`
(+ `speed` 0.1-4; default = the preset's/recipe's own animation). `placement` uses the same placements as
photo/video media (`card` default, `background`, `inset`,
`split-top`, `circle`, `arch`, `polaroid`, ...). Optional:
`material` (colour string or object, overrides the preset/recipe),
`brushes`, `camera`, `lights`, `background` (colour transparent
frames composite over, default `#141033`), `seconds` (loop length, default
one full cycle: turntable 8s, spin/bounce ~4s), `fps` (default 15), `width`/`height`, `character`
(show/hide presenter). Plan-level `"sculta"` is the default for
every scene; scene fields win. CLI: `--sculta robot-head
--sculta-animation bounce --sculta-placement background`.
MCP: `openanimate_sculta` (preset/recipe → MP4 + PNG sequence +
ready scene snippet; no args lists presets and install state), and
`openanimate_create_video` accepts a plan-level `sculta` object.

How it works: Sculta frames are pre-rendered once (transparent PNG
sequence, kept in `~/.cache/openanimate/sculta`, hash-keyed so
re-renders are instant), encoded to a short looping MP4, then fed
through the normal video/media path — captions, character, lip
sync, music/SFX, reels overlays and built-in editing all keep
working over the 3D object.

**Honest limits:** software renderer (simple shaded meshes, no
textures/photoreal lighting, not Blender); frames are pre-rendered,
so the object loops on its own clock and does not react to
narration; H.264 has no alpha, so MP4 frames are composited over
the `background` colour (the cached PNG sequence keeps
transparency); default render size is below full frame and upscaled
by the media path (raise `width`/`height` for sharper, slower
renders). Demo + verify: `demo/sculta/`.

## Original Sculta (wrong-nebula/sculta, linked)

The original [Sculta](https://github.com/wrong-nebula/sculta) is a
pure-Rust headless 3D modeling engine for AI agents: real booleans
and B-rep modeling, watertight meshes, GLB/STEP export and studio
renders, driven by Sculta-Pipe code. OpenAnimate links to it with
the `"sculta3d"` scene field (plan level = default, scene wins):

```json
{ "narration": "...", "sculta3d": { "example": "rocket" } }
{ "narration": "...",
  "sculta3d": { "script": "mug = cyl(0.45, 0.9, segs=48) | shell(0.06)" } }
{ "narration": "...", "sculta3d": { "scriptFile": "part.sculta",
    "animation": "views", "views": ["iso", "front", "right", "top"],
    "placement": "card" } }
```

Examples: `flange` (boolean bolt holes), `mug` (shell + torus
handle), `rocket`, `trophy` (revolved profile) — scripts in
`demo/sculta-original/examples/`. Animation: `views` (crossfade
studio views iso/front/right/top/back/left/quad, slow zoom),
`kenburns` (one view, slow zoom), `none`. Optional `placement`
(same as media, `card` default), `seconds`, `size` (studio render
px, default 768), `unit`, `strict` (default true: watertight
manifold enforced), `character`. CLI: `--sculta3d rocket`.
MCP: `openanimate_sculta3d` (example/script/scriptFile -> MP4 +
GLB + view PNGs + scene snippet; no args lists examples and checks
the engine), and `openanimate_create_video` accepts plan-level
`sculta3d`.

**License/install:** original Sculta is GPL-3.0-or-later;
OpenAnimate is MIT, so Sculta is invoked as an EXTERNAL tool only —
never bundled or copied into OpenAnimate. It runs free via
`npx -y sculta-3d` (first run downloads the npm package, internet
once), or set `OPENANIMATE_SCULTA3D_BIN` to a local Sculta binary
for offline use. Check with `node scripts/doctor.mjs`. Models you
create (GLB/PNG/video) are yours; Sculta itself stays GPL.
Renders cache hash-keyed in `~/.cache/openanimate/sculta-original`
(script + GLB + view PNGs + clip), then ride the normal media
path — captions, character, lip sync, music and editing keep
working. If the engine cannot run, `sculta3d` scenes fail with a
clear install error; renders are never faked.

**Honest limits:** Sculta renders studio stills (light background,
small view label, no alpha) — no true turntable video, so motion
is view crossfades + Ken Burns zoom; first run needs internet for
the npm download. Demo + verify: `demo/sculta-original/`.

## Unlimited generation (prompt / message / voice / reference)

One command, five ways in — and **no length limit in code**:

```bash
# Prompt: topic -> auto script, any length
node scripts/generate.mjs --prompt "saving money habits" --duration 60
node scripts/generate.mjs --prompt "history of trains" --long        # ~3 min
node scripts/generate.mjs --prompt "your topic" --scenes 500         # works
node scripts/generate.mjs --prompt "محنت کی کہانی" --language ur

# Message: your exact words become the narration
node scripts/generate.mjs --message "Assalamualaikum doston. Aaj ki baat..."
node scripts/generate.mjs --message-file message.txt

# Voice: your recording is the narration (split on pauses)
node scripts/generate.mjs --voice my-recording.wav --transcript words.txt

# Reference: original video in a reference's measured style
node scripts/generate.mjs --reference ref.mp4 --topic "growing tomatoes"

# Layer real media on any route
node scripts/generate.mjs --prompt "my shop tour" --photo shop.jpg
```

How it works: the prompt route writes an original script structure
(hook → points/examples/twists in chapters → lesson → CTA) scaled to
the requested duration/scene count, and auto-picks template, reels
design, character and music deterministically (`--seed` changes the
picks; same seed + prompt = same picks). The message route splits
your words into scenes without rewriting their meaning. The voice
route splits your recording on pauses, masters each segment
(high-pass + loudnorm), uses your actual voice as narration with
lip sync from voice energy and music ducked underneath. The
reference route is Step 6 reverse engineering feeding straight into
a render. Long videos render in chunks with a **resume manifest**:
interrupt a render, rerun the same command, and finished chunks are
skipped (unchanged scenes also reuse the editing cache). MCP:
`openanimate_generate_video` (12th tool).

**Honest limits:** "unlimited" means no fixed scene/duration cap —
practical limits are disk space and render time (a 10-minute video
takes roughly 10× a 1-minute render; `--fps 12` speeds long renders
with slightly less smooth motion). Output is OpenAnimate-style
animation, **not photoreal AI video**. Prompt narration is original
scaffold text about your topic — edit any scene in the plan
(`--plan-out`) for your exact script. Voice route without
`--transcript` shows headline-only captions: speech is **not**
transcribed or faked (no bundled local speech-to-text). Demo +
verify: `demo/generate/`.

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
