// Hindi native step (2026-12-18): real synthesis proof clips.
import { synthesizeChunk } from "../../scripts/tts.mjs";
const hindi = "नमस्ते दोस्तों, आज हम एक सुंदर कहानी सुनेंगे। यह कहानी एक छोटे से गाँव की है, जहाँ एक बहादुर लड़का रहता था।";
const jobs = [
  [hindi, "indic-hi-female", "clips/hi-female.wav"],
  [hindi, "indic-hi-male", "clips/hi-male.wav"],
  ["Hello everyone, today we will listen to a beautiful story about a brave boy in a small village.", "hf_alpha", "clips/hi-english-ref.wav"],
  // Digits/Latin dropped-behavior probe: same Devanagari, extra 2026/5/Computer.
  ["मेरे पास किताबें हैं और एक नया घर है।", "indic-hi-female", "clips/hi-clean-probe.wav"],
  ["मेरे पास 2026 में 5 किताबें हैं और एक Computer नया घर है।", "indic-hi-female", "clips/hi-digits-latin-probe.wav"],
];
for (const [text, voice, out] of jobs) {
  const dur = await synthesizeChunk(text, voice, new URL(out, import.meta.url).pathname);
  console.log(out, voice, dur.toFixed(2) + "s");
}
