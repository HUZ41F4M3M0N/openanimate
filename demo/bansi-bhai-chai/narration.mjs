import { synthesizeChunk } from "../../scripts/tts.mjs";
import { ensureMusicFile } from "../../scripts/lib/music.mjs";
import { ensureSfxFile } from "../../scripts/lib/sfx.mjs";
import fs from "node:fs";
export const LINES = [
"بنسی بھائی صبح سے رات تک ڈیڑھ سو کپ چائے بیچتے ہیں۔ لیکن سوال صرف بکری کا نہیں، اصل بچت کتنی ہوتی ہے؟",
"پہلے آمدنی دیکھتے ہیں۔ ایک کپ اسی روپے کا ہے، اور ڈیڑھ سو کپ کا مطلب ہے روز بارہ ہزار روپے کی بکری۔",
"اب خرچہ شروع کرتے ہیں۔ دودھ تین ہزار، پتی اور الائچی چھ سو، اور چینی پانچ سو روپے روز لگتی ہے۔",
"چولہے کی گیس سات سو، کپ نو سو، اور بجلی، پانی اور صفائی پر تین سو روپے روز خرچ ہوتے ہیں۔",
"دکان کے کرائے کا روز کا حصہ ایک ہزار، اور مددگار کی روز کی اجرت پندرہ سو روپے بھی شامل کر لیتے ہیں۔",
"سارا خرچہ ملا کر روز آٹھ ہزار پانچ سو بنتا ہے۔ بارہ ہزار میں سے یہ گیا، تو بچے تین ہزار پانچ سو۔",
"اب تین ہزار پانچ سو کو تیس دن سے ضرب دیں، تو مہینے کی بچت بنتی ہے ایک لاکھ پانچ ہزار روپے۔",
"یاد رکھیں، یہ صرف ایک اندازہ ہے۔ ہر ڈھابے کی قیمت، کرایہ اور بکری الگ ہوتی ہے۔ آپ کے شہر میں چائے کتنے کی ہے؟",
];
if (import.meta.url === `file://${process.argv[1]}`) {
  fs.mkdirSync(new URL("./audio/", import.meta.url), {recursive:true});
  for (let i=0;i<LINES.length;i++) {
    await synthesizeChunk(LINES[i], "signature-ur-male", new URL(`./audio/line${i+1}.wav`, import.meta.url).pathname);
    console.log("line", i+1);
  }
  console.log("music", await ensureMusicFile("storybook-warm"));
  for (const s of ["whoosh","pop","coin","ding"]) console.log(s, await ensureSfxFile(s));
}
