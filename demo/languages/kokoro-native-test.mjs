// Step 6 probe: can Kokoro non-English voices speak native-script text?
// Current pipeline phonemizes everything as English (en-us).
import { synthesizeChunk } from "../../scripts/tts.mjs";
const tests = [
  ["नमस्ते दोस्तों, आज हम एक सुंदर कहानी सुनेंगे।", "hf_alpha", "demo/languages/samples/kokoro-hindi-native-attempt.wav"],
  ["Hola amigos, hoy vamos a escuchar una historia muy bonita.", "ef_dora", "demo/languages/samples/kokoro-spanish-native-attempt.wav"],
  ["Hello friends, today we will listen to a beautiful story.", "hf_alpha", "demo/languages/samples/kokoro-hindi-english.wav"],
];
for (const [t, v, f] of tests) {
  try { console.log(f, (await synthesizeChunk(t, v, f, null)).toFixed(2)); }
  catch (e) { console.log(f, "ERROR", e.message); }
}
