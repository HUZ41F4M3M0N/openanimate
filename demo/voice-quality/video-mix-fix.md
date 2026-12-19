# Video-mix voice muffling fix (2026-12-20)

Huzaifa: voice alone bilkul theek, video ke andar awaaz dabi/unclear.
Test: five-second-plan.json (urdu-kahani template, explicit voice
piper-ur_PK-fasih, music urdu-kahani).

## Culprits (measured)
1. Template auto-stack: awaz-announcer (pitch +1, echo-room 110ms)
   + dramatic tone (pitch -2, speed 0.86, echo-hall 240ms)
   + cinema controls (pitch -2, speed 0.94, bass +7, echo 25,
   reverb 55). Even damped, net slow/deep/echoey: same line took
   6.37s in video vs 4.63s clean.
2. Music masking: ducked music stem -30.3 LUFS, low-mid heavy
   (500-2500 Hz shares -5.4/-10.1 dB), only ~15 LU under narration.
3. Wide stereo: final side/mid -12.7 dB, folds badly on phone speaker.
4. Double limiting: narration limiter 0.84 + final mix limiter 0.70.
5. SFX default volume 80 (whoosh/ding over speech).

## Fix (defaults; opt-in preserved)
- Templates no longer auto-apply tone/controls (suggestions in
  scaffold _guidance); explicit plan voice = clean voice (no template
  voiceCharacter/accent shaping). Explicit tone/controls still work.
- musicVolume default 35 -> 22; ducking threshold 0.015/ratio 10 ->
  0.008/ratio 20, attack 5, release 300.
- sfxVolume default 80 -> 50.
- voiceSpace default wide -> natural (phone-safe); wide opt-in.
- Final mix limiter 0.70 -> 0.84 (single effective ceiling).

## Before -> after (same plan/line)
| measure | before | after |
|---|---|---|
| duration | 6.37s | 4.63s |
| ducked music | -30.3 LUFS | -42.2 LUFS |
| final side/mid | -12.7 dB | -18.1 dB |
| final LUFS / TP | -13.5 / -2.8 | -14.0 / -1.5 |
| narration bands 250-500 / 500-1k | -11.2 / -11.7 dB | -7.1 / -8.2 dB |
| narration presence 2.5-5k | -3.2 dB (echo-boosted) | -6.7 dB (matches clean round3 -6.7) |

Proof: five-second-fixed.mp4, five-second-ab.mp3 (before then after,
LUFS-matched -14). QA script flags duration <5s only (4.63s is the
clean natural length of the line); 1080x1920/AAC verified.
Verify: templates OK, music-sfx OK, voice-quality OK, doctor green,
examples validate, clean-voice assertions pass.
