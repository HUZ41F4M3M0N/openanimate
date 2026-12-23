// OpenAnimate World — cinematic overview video builder (local only).
// Earth -> countries -> cities -> towns -> societies -> forests, cafes,
// restaurants, clinics, salons, offices, houses, shops... populated by
// hundreds of distinct humans from the 100,000 catalog.
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import puppeteer from "puppeteer";
import { characterSVG } from "../../scripts/lib/character.mjs";
import { backgroundSVG, isValidBackground } from "../../scripts/lib/background.mjs";
import { synthesizeChunk } from "../../scripts/tts.mjs";
import { ensureMusicFile } from "../../scripts/lib/music.mjs";
import { ensureSfxFile } from "../../scripts/lib/sfx.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, "../..");
const WORK = path.join(HERE, "work");
fs.mkdirSync(WORK, { recursive: true });
const FPS = 15;

// lang alternates ur/hi — equal importance. Narration native script.
const SCENES = [
  ["earth-space","THE EARTH","ایک پوری دنیا","ur","السلام علیکم! یہ ہے اوپن اینیمیٹ کی دنیا، ایک لاکھ کرداروں کا اپنا جہان۔"],
  ["coastal-city","COUNTRIES","हर देश, हर रंग","hi","नमस्ते! इस दुनिया में हर देश है, हर रंग है, और हर इंसान की अपनी कहानी है।"],
  ["mountain-town","STATES & PROVINCES","صوبے اور ریاستیں","ur","پہاڑوں سے میدانوں تک، ہر صوبے اور ہر ریاست میں زندگی رواں دواں ہے۔"],
  ["city-day","CITIES","बड़े शहर","hi","बड़े शहरों में हज़ारों लोग चलते हैं, काम करते हैं, और सपने देखते हैं।"],
  ["town","TOWNS","چھوٹے قصبے","ur","چھوٹے قصبوں میں سکون ہے، جہاں ہر چہرہ پہچانا جاتا ہے۔"],
  ["apartment","SOCIETIES","मोहल्ले और सोसाइटी","hi","मोहल्लों और सोसाइटी में पड़ोसी मिलते हैं, बच्चे खेलते हैं, शामें रंगीन होती हैं।"],
  ["village","VILLAGES","گاؤں کی زندگی","ur","گاؤں میں صبح پرندوں کی آواز سے ہوتی ہے اور شام چائے کی محفل سے۔"],
  ["forest","FORESTS","घने जंगल","hi","घने जंगलों में हवा गाती है और हमारे किरदार प्रकृति के साथ चलते हैं।"],
  ["farm","FARMS","کھیت اور کسان","ur","کھیتوں میں کسان محنت کرتے ہیں تاکہ پوری دنیا کا پیٹ بھر سکے۔"],
  ["park","PARKS","पार्क और बगीचे","hi","पार्कों में दोस्त बैठते हैं, हँसते हैं, और ज़िंदगी का मज़ा लेते हैं।"],
  ["beach","BEACHES","سمندر کا کنارہ","ur","سمندر کے کنارے لہریں آتی ہیں اور کردار ریت پر چلتے مسکراتے ہیں۔"],
  ["mountains","MOUNTAINS","ऊँचे पहाड़","hi","ऊँचे पहाड़ों पर चढ़ने वाले हिम्मत वाले लोग भी इसी दुनिया में रहते हैं।"],
  ["cafe","CAFÉS","کیفے کی محفل","ur","کیفے میں دوست کافی پیتے ہیں اور نئے خوابوں کی باتیں کرتے ہیں۔"],
  ["restaurant","RESTAURANTS","रेस्टोरेंट","hi","रेस्टोरेंट में स्वादिष्ट खाना बनता है और मेज़ों पर खुशियाँ परोसी जाती हैं।"],
  ["bakery","BAKERIES","بیکری کی خوشبو","ur","بیکری سے تازہ روٹی کی خوشبو آتی ہے اور لوگ مسکرا کر خریدتے ہیں۔"],
  ["salon","SALONS","सैलून","hi","सैलून में हर कोई नया अंदाज़ पाता है और आईने में मुस्कुराता है।"],
  ["clinic","CLINICS","کلینک اور دیکھ بھال","ur","کلینک میں ڈاکٹر مریضوں کی دیکھ بھال کرتے ہیں، صحت سب سے بڑی دولت ہے۔"],
  ["hospital","HOSPITALS","अस्पताल","hi","अस्पताल में डॉक्टर और नर्स दिन रात लोगों की सेवा में लगे रहते हैं।"],
  ["school","SCHOOLS","اسکول اور بچے","ur","اسکول میں بچے پڑھتے ہیں، کھیلتے ہیں اور کل کے ہیرو بنتے ہیں۔"],
  ["library","LIBRARIES","लाइब्रेरी","hi","लाइब्रेरी में किताबों की दुनिया है, जहाँ हर पन्ना एक नई कहानी सुनाता है।"],
  ["office-room","OFFICES","دفتر کا کام","ur","دفتروں میں ٹیمیں مل کر کام کرتی ہیں اور بڑے بڑے منصوبے بناتی ہیں۔"],
  ["office-tower","BUSINESSES","कारोबार और इमारतें","hi","ऊँची इमारतों में कारोबार चलता है और हर मंज़िल पर नई मेहनत होती है।"],
  ["grocery-shop","SHOPS","دکانیں اور بازار","ur","دکانوں اور بازاروں میں رونق ہے، ہر گلی میں زندگی کی چہل پہل ہے۔"],
  ["clothing-shop","MARKETS","बाज़ार की रौनक","hi","बाज़ार में रंग बिरंगे कपड़े हैं और हर ग्राहक की अपनी पसंद है।"],
  ["house","HOUSES","گھر، پیارا گھر","ur","ہر گھر میں ایک خاندان ہے، محبت ہے اور واپسی کا سکون ہے۔"],
  ["kitchen","HOMES","घर की रसोई","hi","रसोई में माँ के हाथ का खाना बनता है और पूरा घर महक उठता है।"],
  ["gym","GYMS","ورزش اور صحت","ur","جم میں لوگ ورزش کرتے ہیں تاکہ جسم اور ذہن دونوں مضبوط رہیں۔"],
  ["city-night","100,000 CHARACTERS","एक लाख किरदार","hi","रात को शहर जगमगाता है। ये थी ओपन एनिमेट की दुनिया, एक लाख किरदारों का घर!"],
];
const VOICES = { ur: ["signature-ur-female","signature-ur-male"], hi: ["signature-hi-female","signature-hi-male"] };
const POSES = ["walk","idle","wave","point","celebrate","think","walk","idle"];
const EXPRS = ["smile","grin","happy-eyes","smile","grin","wow"];

// distinct humans sampled across the whole 100k range
let cursor = 7; const used = new Set();
function nextHuman() {
  cursor = (cursor + 1973) % 100000;
  let id = `human-${String(cursor + 1).padStart(4, "0")}`;
  while (used.has(id)) { cursor = (cursor + 1) % 100000; id = `human-${String(cursor + 1).padStart(4, "0")}`; }
  used.add(id); return id;
}
const rnd = (seed) => { const x = Math.sin(seed * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };

function crowd(sceneIdx, count) {
  const rows = [ // [bottomY, size, share]
    [1150, 150], [1280, 185], [1440, 235], [1620, 300],
  ];
  const chars = [];
  for (let i = 0; i < count; i++) {
    const row = i % 4;
    const [bottom, size] = rows[row];
    const per = Math.ceil(count / 4);
    const slot = Math.floor(i / 4);
    const x = 30 + (slot + 0.5) * (1020 / per) + (rnd(sceneIdx * 100 + i) - 0.5) * 60;
    const walker = i % 3 !== 2;
    chars.push({
      id: nextHuman(), x: Math.round(x), bottom: bottom + Math.round((rnd(i * 7 + sceneIdx) - 0.5) * 30),
      size: Math.round(size * (0.9 + rnd(i * 13 + sceneIdx) * 0.2)),
      pose: walker ? "walk" : POSES[i % POSES.length],
      expr: EXPRS[i % EXPRS.length],
      dir: i % 2 ? 1 : -1, speed: walker ? 26 + rnd(i * 3 + sceneIdx) * 34 : 0,
      phase: rnd(i * 17 + sceneIdx) * 6.28, z: row,
    });
  }
  return chars;
}

const probe = (f) => parseFloat(execFileSync("ffprobe", ["-v","error","-show_entries","format=duration","-of","csv=p=0",f]).toString());

// 1) narration
const scenes = [];
for (let i = 0; i < SCENES.length; i++) {
  const [bg, headline, sub, lang, narration] = SCENES[i];
  if (!isValidBackground(bg)) throw new Error("bad bg " + bg);
  const voice = VOICES[lang][Math.floor(i / 2) % 2];
  const wav = path.join(WORK, `narr-${String(i).padStart(2,"0")}.wav`);
  if (!fs.existsSync(wav)) await synthesizeChunk(narration, voice, wav);
  const dur = probe(wav) + 0.9;
  scenes.push({ bg, headline, sub, lang, narration, voice, wav, dur,
    chars: crowd(i, i === SCENES.length - 1 ? 26 : 18) });
  console.log(i, bg, lang, voice, dur.toFixed(1) + "s");
}
let start = 0; for (const s of scenes) { s.start = start; start += s.dur; }
const TOTAL = start;
console.log("TOTAL", TOTAL.toFixed(1), "distinct humans", used.size);

// 2) HTML
const font = (p) => "file://" + path.join(ROOT, "assets/fonts", p);
const sceneHTML = scenes.map((s, i) => `
<section class="scene" id="sc${i}">
  <div class="bg">${backgroundSVG(s.bg, { t: 2, uid: "w" + i })}</div>
  <div class="scrim"></div>
  <div class="head"><div class="kicker">OPENANIMATE WORLD · ${i + 1}/${scenes.length}</div>
  <h1>${s.headline}</h1><div class="sub" lang="${s.lang}">${s.sub}</div></div>
  ${s.chars.map((c) => `<div class="char" data-x="${c.x}" data-bottom="${c.bottom}" data-size="${c.size}" data-dir="${c.dir}" data-speed="${c.speed}" data-phase="${c.phase}" style="z-index:${10 + c.z};width:${c.size}px;height:${c.size}px">${characterSVG(c.id, { pose: c.pose, expression: c.expr, t: 1.2, size: c.size })}</div>`).join("")}
  <div class="cap" lang="${s.lang}">${s.narration}</div>
</section>`).join("\n");

const html = `<!DOCTYPE html><html><head><meta charset="utf-8"><style>
@font-face{font-family:Inter;src:url(${font("inter/inter-latin-800-normal.woff2")});font-weight:800}
@font-face{font-family:Inter;src:url(${font("inter/inter-latin-700-normal.woff2")});font-weight:700}
@font-face{font-family:Nastaliq;src:url(${font("noto-nastaliq-urdu/noto-nastaliq-urdu-arabic-700-normal.woff2")});font-weight:700}
@font-face{font-family:Devanagari;src:url(${font("noto-sans-devanagari/noto-sans-devanagari-devanagari-700-normal.woff2")});font-weight:700}
*{margin:0;padding:0;box-sizing:border-box}
body{width:1080px;height:1920px;overflow:hidden;background:#0f0d2e;font-family:Inter,sans-serif;color:#fff}
.scene{position:absolute;inset:0;display:none;overflow:hidden}
.bg{position:absolute;inset:-40px}.bg svg{width:1160px;height:2000px;display:block}
.scrim{position:absolute;inset:0;background:linear-gradient(180deg,rgba(8,8,32,.55),rgba(8,8,32,0) 34%,rgba(8,8,32,0) 62%,rgba(8,8,32,.55))}
.head{position:absolute;top:86px;left:0;right:0;text-align:center;z-index:30}
.kicker{font-size:30px;font-weight:700;letter-spacing:5px;color:#FFD166;text-shadow:0 3px 16px rgba(0,0,0,.7)}
h1{font-size:96px;font-weight:800;letter-spacing:1px;line-height:1.05;text-shadow:0 6px 34px rgba(0,0,0,.75);margin-top:14px}
.sub{font-size:52px;font-weight:700;margin-top:10px;text-shadow:0 4px 22px rgba(0,0,0,.8)}
.sub[lang=ur]{font-family:Nastaliq;line-height:1.9}
.sub[lang=hi]{font-family:Devanagari}
.char{position:absolute;left:0;bottom:0;will-change:transform}
.char svg{width:100%;height:100%;display:block;filter:drop-shadow(0 10px 14px rgba(0,0,0,.35))}
.cap{position:absolute;left:56px;right:56px;bottom:64px;z-index:30;text-align:center;font-size:44px;font-weight:700;
 background:rgba(10,10,36,.62);border:2px solid rgba(255,255,255,.25);border-radius:28px;padding:26px 34px}
.cap[lang=ur]{font-family:Nastaliq;line-height:1.95;direction:rtl}
.cap[lang=hi]{font-family:Devanagari;line-height:1.55}
#bar{position:absolute;top:0;left:0;height:12px;background:linear-gradient(90deg,#FFB020,#2EE6A8);z-index:50}
#brand{position:absolute;top:36px;left:52px;z-index:50;font-size:34px;font-weight:800;text-shadow:0 3px 14px rgba(0,0,0,.7)}
#brand span{color:#FFB020}
</style></head><body>
<div id="bar"></div><div id="brand">OpenAnimate<span>.</span></div>
${sceneHTML}
<script>
const STARTS=${JSON.stringify(scenes.map(s=>+s.start.toFixed(3)))};
const DURS=${JSON.stringify(scenes.map(s=>+s.dur.toFixed(3)))};
const TOTAL=${TOTAL.toFixed(3)};
const secs=[...document.querySelectorAll('.scene')];
window.__setTime=(t)=>{
  let i=STARTS.findIndex((s,k)=>t>=s&&t<s+DURS[k]); if(i<0)i=secs.length-1;
  secs.forEach((el,k)=>el.style.display=k===i?'block':'none');
  const lt=t-STARTS[i], d=DURS[i];
  const sec=secs[i];
  // camera push-in + parallax bg drift (Motion Director feel)
  const zoom=1+0.05*(lt/d);
  sec.querySelector('.bg').style.transform=\`scale(\${zoom}) translateX(\${-14*(lt/d)}px)\`;
  const head=sec.querySelector('.head');
  const hin=Math.min(1,lt/0.55), ease=1-Math.pow(1-hin,3);
  head.style.opacity=ease; head.style.transform=\`translateY(\${(1-ease)*-46}px)\`;
  const cap=sec.querySelector('.cap');
  cap.style.opacity=Math.min(1,Math.max(0,(lt-0.25)/0.4));
  sec.querySelectorAll('.char').forEach(el=>{
    const x0=+el.dataset.x, bottom=+el.dataset.bottom, size=+el.dataset.size;
    const dir=+el.dataset.dir, speed=+el.dataset.speed, ph=+el.dataset.phase;
    let x=x0+dir*speed*lt;
    x=((x+size)%(1080+2*size)+(1080+2*size))%(1080+2*size)-size;
    const bob=speed>0?Math.abs(Math.sin(lt*5.2+ph))*12:Math.sin(lt*1.8+ph)*5;
    const pop=Math.min(1,lt/0.5), pe=1+2.2*Math.pow(pop-1,3)+1.2*Math.pow(pop-1,2);
    el.style.transform=\`translate(\${x-size/2}px,\${bottom-size-1920}px) translateY(\${-bob}px) scale(\${dir<0?-pe:pe},\${pe})\`;
    el.style.bottom='0px'; el.style.top='1920px';
  });
  document.getElementById('bar').style.width=(1080*t/TOTAL)+'px';
};
window.__setTime(0);
</script></body></html>`;
const htmlPath = path.join(WORK, "world.html");
fs.writeFileSync(htmlPath, html);
console.log("html MB", (html.length / 1048576).toFixed(1));

// 3) frames
const framesDir = path.join(WORK, "frames");
fs.mkdirSync(framesDir, { recursive: true });
const totalFrames = Math.ceil(TOTAL * FPS);
if (!fs.existsSync(path.join(framesDir, `f${String(totalFrames - 1).padStart(5,"0")}.jpg`))) {
  const browser = await puppeteer.launch({ args: ["--no-sandbox","--disable-dev-shm-usage"] });
  const page = await browser.newPage();
  await page.setViewport({ width: 1080, height: 1920 });
  await page.goto("file://" + htmlPath, { waitUntil: "load", timeout: 120000 });
  await page.evaluate(() => document.fonts.ready);
  for (let f = 0; f < totalFrames; f++) {
    await page.evaluate((t) => window.__setTime(t), f / FPS);
    await page.screenshot({ path: path.join(framesDir, `f${String(f).padStart(5,"0")}.jpg`), type: "jpeg", quality: 84 });
    if (f % 300 === 0) console.log("frame", f, "/", totalFrames);
  }
  await browser.close();
}
console.log("frames done", totalFrames);

// 4) audio mix: narration padded per scene + music + transition whoosh
const music = await ensureMusicFile("cinematic-wide");
const whoosh = await ensureSfxFile("whoosh");
const narrList = path.join(WORK, "narr.txt");
fs.writeFileSync(narrList, scenes.map((s, i) => {
  const padded = path.join(WORK, `pad-${String(i).padStart(2,"0")}.wav`);
  execFileSync("ffmpeg", ["-y","-v","error","-i",s.wav,"-af",`adelay=350|350,apad,atrim=0:${s.dur.toFixed(3)}`,"-ar","48000","-ac","1",padded]);
  return `file '${padded}'`;
}).join("\n"));
const narrAll = path.join(WORK, "narration.wav");
execFileSync("ffmpeg", ["-y","-v","error","-f","concat","-safe","0","-i",narrList,"-c:a","pcm_s16le",narrAll]);

const out = path.join(HERE, "world-overview.mp4");
const whooshInputs = scenes.slice(1).map(() => ["-i", whoosh]).flat();
const whooshFilter = scenes.slice(1).map((s, k) =>
  `[${k + 3}:a]adelay=${Math.round(s.start * 1000)}|${Math.round(s.start * 1000)},volume=0.16[w${k}]`).join(";");
const mixIns = "[1:a][2:a]" + scenes.slice(1).map((_, k) => `[w${k}]`).join("");
execFileSync("ffmpeg", ["-y","-v","error",
  "-framerate", String(FPS), "-i", path.join(framesDir, "f%05d.jpg"),
  "-i", narrAll, "-stream_loop","-1","-i", music, ...whooshInputs,
  "-filter_complex",
  `[2:a]volume=0.11,afade=t=in:d=2,afade=t=out:st=${(TOTAL-3).toFixed(2)}:d=3[mus];${whooshFilter};${mixIns.replace("[2:a]","[mus]")}amix=inputs=${2 + scenes.length - 1}:normalize=0,alimiter=limit=0.95[a]`,
  "-map","0:v","-map","[a]","-t",TOTAL.toFixed(3),
  "-c:v","libx264","-pix_fmt","yuv420p","-r","30","-crf","19","-preset","medium",
  "-c:a","aac","-b:a","160k","-movflags","+faststart", out], { stdio: "inherit" });
console.log("OUT", out, probe(out).toFixed(1) + "s");

// 5) sheet: one still per scene, tiled
const stills = scenes.map((s, i) => {
  const f = path.join(WORK, `still-${String(i).padStart(2,"0")}.jpg`);
  execFileSync("ffmpeg", ["-y","-v","error","-ss",String(s.start + s.dur * 0.55),"-i",out,"-frames:v","1","-vf","scale=270:480",f]);
  return f;
});
execFileSync("ffmpeg", ["-y","-v","error", ...stills.map(f => ["-i", f]).flat(),
  "-filter_complex", `${stills.map((_, i) => `[${i}:v]`).join("")}xstack=inputs=${stills.length}:grid=7x4[a]`,
  "-map","[a]", path.join(HERE, "world-sheet.png")]);

fs.writeFileSync(path.join(HERE, "scenes.json"), JSON.stringify({
  totalSeconds: +TOTAL.toFixed(1), distinctHumansShown: used.size,
  scenes: scenes.map(s => ({ bg: s.bg, headline: s.headline, lang: s.lang, voice: s.voice,
    narration: s.narration, seconds: +s.dur.toFixed(1), characters: s.chars.map(c => c.id) })),
}, null, 2));
console.log("DONE distinct", used.size);
