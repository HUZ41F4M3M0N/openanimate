# REA analysis — ref-listicle

- Target: /home/hatch/workspace/animation-skill/openanimate/demo/reverse/ref-listicle.mp4
- Kind: video
- Engine: rea 7.2.0 via npx -y rea-agents (npm, free)
- Command: `rea inspect-byte-entropy /home/hatch/workspace/animation-skill/openanimate/demo/reverse/ref-listicle.mp4 --json  (+ OpenAnimate video reverse; REA inspect-artifact rejects MP4)`
- Question: How is this reference video structured, scene by scene?

## Evidence facts
- Reference is 1080x1920, 17.3 seconds, measured as 4 scenes
- Average scene length 4.33 seconds; caption band measured at unknown
- Palette #d5ebf3, #312c33, #8b9297, #4f494a, #483734; brightness 0.549, saturation 0.33
- Closest original style: template listicle, reels design listicle-viral, theme typewriter, music ads-bright
- REA byte-entropy evidence recorded for the exact file (SHA-256/entropy in analysis JSON)

## Limitations
- REA does not analyze video content: inspect-artifact rejects MP4 as an unsupported binary format (verified live).
- Scene/palette/caption measurements are OpenAnimate heuristics, not REA evidence and not understanding.
- Narration text, exact fonts, characters and brands are not extracted; nothing from the reference is copied.

Lawful use only: software you own or are authorized to examine. Original explanation only — no copied assets, code, text, characters or logos.
