// Generate one short sample clip per representative voice (12 voices
// across languages/genders/accents) into demo/voices/samples/.
import path from "node:path";
import { fileURLToPath } from "node:url";
import { synthesizeChunk } from "../../scripts/tts.mjs";
import { getVoice } from "../../scripts/lib/voice.mjs";

const here = path.dirname(fileURLToPath(import.meta.url));
const SAMPLE_VOICES = [
  "af_heart", "af_bella", "am_michael", "am_fenrir", // American English F/F/M/M
  "bf_emma", "bm_george",                            // British English F/M
  "hf_alpha", "hm_omega",                            // Hindi F/M
  "ef_dora", "ff_siwis", "jf_alpha", "zf_xiaoxiao",  // Spanish, French, Japanese, Mandarin F
];
for (const id of SAMPLE_VOICES) {
  const v = getVoice(id);
  const text = `Hello, I am ${v.name.split(" — ")[0]}. This is my free OpenAnimate voice.`;
  const file = path.join(here, "samples", `${id}.wav`);
  const duration = await synthesizeChunk(text, id, file);
  console.log(`${id}\t${v.name}\t${duration.toFixed(2)}s\t${file}`);
}
