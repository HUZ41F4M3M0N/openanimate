// Step 5 Japanese native test clips (2026-12-18).
import { synthesizeChunk } from "../../scripts/tts.mjs";
import { japanesePhonemes } from "../../scripts/lib/japanese-g2p.mjs";
const dir = new URL("./clips/", import.meta.url).pathname;
const clips = [
  ["ja-female.wav", "jf_alpha", "こんにちは、今日は美しい物語を聞きましょう。"],
  ["ja-male.wav", "jm_kumo", "学校でずっと待っています。東京は大きい町です。"],
  ["ja-kana-female.wav", "jf_alpha", "きょうは いい てんきですね。いっしょに さんぽしましょう。"],
  ["ja-english-ref.wav", "jf_alpha", "Hello everyone, today we will listen to a beautiful story."],
];
for (const [file, voice, text] of clips) {
  if (/[぀-ヿ一-鿿]/.test(text)) console.log(file, await japanesePhonemes(text));
  const dur = await synthesizeChunk(text, voice, dir + file);
  console.log(file, voice, "duration", dur);
}
