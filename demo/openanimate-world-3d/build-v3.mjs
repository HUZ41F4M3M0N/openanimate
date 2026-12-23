// OpenAnimate World 3D — realistic detailed overview video builder (local only).
// Real Three.js 3D dioramas (interior-mapped windows, Poly Haven brick,
// soft shadows, fog, glow) populated by distinct humans from the 100k catalog.
// Characters are 2D art sprites grounded in the 3D world (honest limit).
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import puppeteer from "puppeteer";
import { characterSVG } from "../../scripts/lib/character.mjs";
import { synthesizeChunk } from "../../scripts/tts.mjs";
import { ensureMusicFile } from "../../scripts/lib/music.mjs";
import { ensureSfxFile } from "../../scripts/lib/sfx.mjs";
import { searchHumans } from "../../scripts/lib/human-world.mjs";
import { PLACEMENTS } from "./placements-v2.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, "../..");
const WORK = path.join(HERE, "work-v3");
fs.mkdirSync(WORK, { recursive: true });
const FPS = 10;
const STILLS = process.env.STILLS === "1";

// kind, headline, sub, lang, narration (ur/hi alternating — equal importance)
const SCENES = [
  ["earth","THE EARTH","ایک پوری دنیا","ur","السلام علیکم! یہ ہے اوپن اینیمیٹ کی تین جہتی دنیا، ایک لاکھ کرداروں کا اپنا جہان۔"],
  ["city","COUNTRIES & CITIES","हर देश, बड़े शहर","hi","नमस्ते! हर देश और हर बड़े शहर में हज़ारों लोग चलते हैं, काम करते हैं और सपने देखते हैं।"],
  ["town","TOWNS & SOCIETIES","قصبے اور محلے","ur","چھوٹے قصبوں اور محلوں میں سکون ہے، جہاں ہر چہرہ پہچانا جاتا ہے اور شامیں رنگین ہوتی ہیں۔"],
  ["forest","FORESTS","घने जंगल","hi","घने जंगलों में हवा गाती है, रोशनी पत्तों से छनकर आती है और हमारे किरदार प्रकृति के साथ चलते हैं।"],
  ["cafe","CAFÉS","کیفے کی محفل","ur","کیفے میں دوست کافی پیتے ہیں، کھڑکیوں میں روشنی جلتی ہے اور نئے خوابوں کی باتیں ہوتی ہیں۔"],
  ["restaurant","RESTAURANTS","रेस्टोरेंट","hi","रेस्टोरेंट में स्वादिष्ट खाना बनता है और हर मेज़ पर खुशियाँ परोसी जाती हैं।"],
  ["salon","SALONS","سیلون","ur","سیلون میں ہر کوئی نیا انداز پاتا ہے اور آئینے میں مسکرا کر خود کو دیکھتا ہے۔"],
  ["clinic","CLINICS","क्लीनिक और देखभाल","hi","क्लीनिक में डॉक्टर मरीज़ों की देखभाल करते हैं, क्योंकि सेहत सबसे बड़ी दौलत है।"],
  ["office","OFFICES & BUSINESS","دفتر اور کاروبار","ur","دفتروں اور اونچی عمارتوں میں ٹیمیں مل کر کام کرتی ہیں اور بڑے بڑے منصوبے بناتی ہیں۔"],
  ["market","SHOPS & MARKETS","बाज़ार की रौनक","hi","दुकानों और बाज़ारों में रौनक है, रंग बिरंगे ठेले हैं और हर गली में ज़िंदगी की चहल पहल है।"],
  ["home","HOUSES & HOMES","گھر، پیارا گھر","ur","ہر گھر میں ایک خاندان ہے، محبت ہے، آگ کی گرمی ہے اور واپسی کا سکون ہے۔"],
  ["nature","PARKS, FARMS & SEAS","पहाड़, खेत और समंदर","hi","पार्कों, खेतों, पहाड़ों और समंदर के किनारे भी यही दुनिया साँस लेती है।"],
  ["school","SCHOOLS & LIBRARIES","اسکول اور لائبریری","ur","اسکول میں بچے پڑھتے اور کھیلتے ہیں، اور لائبریری کی ہر کتاب ایک نئی کہانی سناتی ہے۔"],
  ["finale","100,000 CHARACTERS","एक लाख किरदार","hi","रात को शहर जगमगाता है और आतिशबाज़ी होती है। ये थी ओपन एनिमेट की दुनिया, एक लाख किरदारों का घर!"],
];
const VOICES = { ur:["signature-ur-female","signature-ur-male"], hi:["signature-hi-female","signature-hi-male"] };
const EXPR = { walk:"smile", idle:"smile", wave:"grin", point:"smile", celebrate:"happy-eyes", think:"smile" };
const AGE_H = { child:1.18, young:1.68, adult:1.75, elder:1.62 };
const used = new Set(); let pickSeed = 7;
function pickHuman(q){
  const probe = searchHumans(q, { limit: 1 });
  if (!probe.total) throw new Error("no humans for query: " + q);
  pickSeed = (pickSeed * 997 + 131) % 100000;
  const offset = pickSeed % Math.max(1, probe.total - 40);
  const { results } = searchHumans(q, { limit: 60, offset });
  const found = results.find(h => !used.has(h.id)) || searchHumans(q,{limit:200}).results.find(h=>!used.has(h.id));
  if (!found) throw new Error("all humans used for query: " + q);
  used.add(found.id); return found;
}
const probe = f => parseFloat(execFileSync("ffprobe",["-v","error","-show_entries","format=duration","-of","csv=p=0",f]).toString());

const scenes = []; const allChars = []; const texSeen = new Set();
for (let i=0;i<SCENES.length;i++){
  const [kind,headline,sub,lang,narration] = SCENES[i];
  const voice = VOICES[lang][Math.floor(i/2)%2];
  const wav = path.join(HERE,"work-v2",`narr-${String(i).padStart(2,"0")}.wav`); // reuse v2 narration, voice files untouched
  if (!fs.existsSync(wav)) await synthesizeChunk(narration, voice, wav);
  const dur = Math.max(7, probe(wav) + 1.1);
  const placements = (PLACEMENTS[kind] || []).map(spec => {
    const human = pickHuman(spec.q);
    const texKey = `${human.id}:${spec.pose}`;
    if (!texSeen.has(texKey)) {
      texSeen.add(texKey);
      const svg = characterSVG(human.id,{pose:spec.pose,expression:EXPR[spec.pose]||"smile",t:1.2,size:420});
      allChars.push({id:texKey, uri:"data:image/svg+xml;charset=utf-8,"+encodeURIComponent(svg)});
    }
    const { q, ...rest } = spec;
    return { ...rest, id: human.id, texKey, name: human.name,
      profession: human.traits.profession || "none", age: human.age,
      h: (spec.h || AGE_H[human.age] || 1.72) * 1.12, phase: (used.size * 1.37) % 6.28 };
  });
  scenes.push({kind,headline,sub,lang,narration,voice,wav,dur,placements});
  console.log(i,kind,lang,voice,dur.toFixed(1)+"s","chars",placements.length);
}
// v3 proof clip: city (footpath+crosswalk) -> cafe (sitting) -> home (sofa) -> finale (night crosswalk)
const SUBSET=[1,4,13]; // city+cafe+finale = 27.4s proof (home in stills/before-after)
const ACTIVE = STILLS ? scenes : SUBSET.map(i=>scenes[i]);
let start=0; for (const s of ACTIVE){ s.start=start; start+=s.dur; }
const TOTAL=start;
console.log("TOTAL",TOTAL.toFixed(1),"active scenes",ACTIVE.map(s=>s.kind).join(","),"distinct humans cast",used.size);

const font = p => "file://"+path.join(ROOT,"assets/fonts",p);
const brickPath = path.join(process.env.HOME,".cache/openanimate/polyhaven/dark_brick_wall_1k.jpg");
const data = {
  total:TOTAL, brickUrl: fs.existsSync(brickPath) ? "file://"+brickPath : "",
  scenes: ACTIVE.map(({kind,headline,sub,lang,narration,dur,start,placements})=>({kind,headline,sub,lang,narration,dur,start,placements})),
  allChars,
};
const sceneJs = fs.readFileSync(path.join(HERE,"scene-v3.js"),"utf8");
const html = `<!DOCTYPE html><html><head><meta charset="utf-8">
<script type="importmap">{"imports":{"three":"file://${ROOT}/node_modules/three/build/three.module.js"}}</script>
<style>
@font-face{font-family:Inter;src:url(${font("inter/inter-latin-800-normal.woff2")});font-weight:800}
@font-face{font-family:Inter;src:url(${font("inter/inter-latin-700-normal.woff2")});font-weight:700}
@font-face{font-family:Nastaliq;src:url(${font("noto-nastaliq-urdu/noto-nastaliq-urdu-arabic-700-normal.woff2")});font-weight:700}
@font-face{font-family:Devanagari;src:url(${font("noto-sans-devanagari/noto-sans-devanagari-devanagari-700-normal.woff2")});font-weight:700}
*{margin:0;padding:0;box-sizing:border-box}
body{width:1080px;height:1920px;overflow:hidden;background:#0a1030;font-family:Inter,sans-serif;color:#fff}
#gl{position:absolute;inset:0;width:1080px;height:1920px;display:block}
.scrim{position:absolute;inset:0;pointer-events:none;background:linear-gradient(180deg,rgba(6,8,28,.5),rgba(6,8,28,0) 30%,rgba(6,8,28,0) 64%,rgba(6,8,28,.5))}
#vignette{position:absolute;inset:0;pointer-events:none;z-index:22;background:radial-gradient(ellipse at center,transparent 52%,rgba(4,6,18,.50) 100%)}
#grade{position:absolute;inset:0;pointer-events:none;z-index:20;opacity:.30;background:linear-gradient(180deg,rgba(255,183,110,.34),rgba(255,255,255,0) 38%,rgba(22,72,104,.34))}
#bokeh{position:absolute;inset:0;pointer-events:none;z-index:21;opacity:.52;background:radial-gradient(circle at 3% 16%,rgba(255,232,185,.34) 0,rgba(255,232,185,.12) 72px,transparent 150px),radial-gradient(circle at 97% 27%,rgba(185,222,255,.30) 0,rgba(185,222,255,.10) 88px,transparent 176px),radial-gradient(circle at 7% 84%,rgba(255,194,154,.25) 0,rgba(255,194,154,.09) 96px,transparent 190px),radial-gradient(circle at 95% 77%,rgba(255,242,205,.23) 0,rgba(255,242,205,.08) 76px,transparent 158px)}
#grain{position:absolute;inset:0;pointer-events:none;opacity:.05;background-image:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='160'%3E%3Cfilter id='n'%3E%3CfeTurbulence baseFrequency='.9' numOctaves='2'/%3E%3C/filter%3E%3Crect width='160' height='160' filter='url(%23n)' opacity='.55'/%3E%3C/svg%3E")}
#fade{position:absolute;inset:0;background:#05071a;pointer-events:none;opacity:0}
#head{position:absolute;top:92px;left:0;right:0;text-align:center;z-index:30}
#kicker{font-size:30px;font-weight:700;letter-spacing:5px;color:#FFD166;text-shadow:0 3px 16px rgba(0,0,0,.75)}
#title{font-size:88px;font-weight:800;letter-spacing:1px;line-height:1.05;text-shadow:0 6px 34px rgba(0,0,0,.8);margin-top:14px;padding:0 40px}
#sub{font-size:54px;font-weight:700;margin-top:8px;text-shadow:0 4px 22px rgba(0,0,0,.85)}
#sub[lang=ur]{font-family:Nastaliq;line-height:1.9}
#sub[lang=hi]{font-family:Devanagari}
#cap{position:absolute;left:56px;right:56px;bottom:64px;z-index:30;text-align:center;font-size:44px;font-weight:700;
 background:rgba(8,10,34,.64);border:2px solid rgba(255,255,255,.25);border-radius:28px;padding:26px 34px}
#cap[lang=ur]{font-family:Nastaliq;line-height:1.95;direction:rtl}
#cap[lang=hi]{font-family:Devanagari;line-height:1.55}
#bar{position:absolute;top:0;left:0;height:12px;background:linear-gradient(90deg,#FFB020,#2EE6A8);z-index:50}
#brand{position:absolute;top:36px;left:52px;z-index:50;font-size:34px;font-weight:800;text-shadow:0 3px 14px rgba(0,0,0,.75)}
#brand span{color:#FFB020}
</style></head><body>
<canvas id="gl" width="1080" height="1920"></canvas>
<div class="scrim"></div><div id="grade"></div><div id="bokeh"></div><div id="vignette"></div><div id="grain"></div><div id="fade"></div>
<div id="bar"></div><div id="brand">OpenAnimate<span>.</span></div>
<div id="head"><div id="kicker"></div><div id="title"></div><div id="sub"></div></div>
<div id="cap"></div>
<script>window.__DATA=${JSON.stringify(data)};</script>
<script type="module">${sceneJs}</script>
</body></html>`;
const htmlPath = path.join(WORK,"world3d-v3.html");
fs.writeFileSync(htmlPath,html);
console.log("html MB",(html.length/1048576).toFixed(1));
fs.writeFileSync(path.join(HERE,"scenes-v3.json"),JSON.stringify(
  ACTIVE.map(({kind,headline,lang,narration,voice,dur,placements})=>({kind,headline,lang,narration,voice,dur:+dur.toFixed(2),characters:placements.length,placements:placements.map(p=>({id:p.id,name:p.name,profession:p.profession,age:p.age,role:p.role,pose:p.pose,x:p.x,z:p.z,move:p.move.type}))})),null,2));

const browser = await puppeteer.launch({protocolTimeout:900000,args:["--no-sandbox","--disable-dev-shm-usage","--use-gl=angle","--use-angle=swiftshader","--allow-file-access-from-files","--enable-unsafe-swiftshader"]});
const page = await browser.newPage();
await page.setViewport({width:1080,height:1920,deviceScaleFactor:STILLS?1:0.5556});
page.on("pageerror",e=>console.error("PAGEERROR",e.message));
page.on("console",m=>{ if(m.type()==="error") console.error("CONSOLE",m.text()); });
await page.goto("file://"+htmlPath,{waitUntil:"domcontentloaded",timeout:90000});
await page.evaluate(()=>window.__ready);
await page.evaluate(()=>Promise.race([document.fonts.ready,new Promise(r=>setTimeout(r,30000))]));
console.log("page ready");

if (STILLS){
  const dir=path.join(HERE,"stills-v3"); fs.mkdirSync(dir,{recursive:true});
  for (let i=0;i<ACTIVE.length;i++){
    await page.evaluate(t=>window.__setTime(t), ACTIVE[i].start+ACTIVE[i].dur*0.55);
    await page.screenshot({path:path.join(dir,`s${String(i).padStart(2,"0")}-${ACTIVE[i].kind}.jpg`),type:"jpeg",quality:88});
    console.log("still",i,ACTIVE[i].kind);
  }
  await browser.close();
  execFileSync("ffmpeg",["-y","-v","error","-pattern_type","glob","-i",path.join(dir,"s*.jpg"),
    "-filter_complex","scale=270:480,tile=4x4:margin=6:padding=6","-frames:v","1",path.join(HERE,"qa-sheet-v3-stills.png")]);
  console.log("sheet done"); process.exit(0);
}

const framesDir=path.join(WORK,"frames"); fs.mkdirSync(framesDir,{recursive:true});
const totalFrames=Math.ceil(TOTAL*FPS); const tRender=Date.now();
if (!fs.existsSync(path.join(framesDir,`f${String(totalFrames-1).padStart(5,"0")}.jpg`))){
  for (let f=0;f<totalFrames;f++){
    await page.evaluate(t=>window.__setTime(t), f/FPS);
    await page.screenshot({path:path.join(framesDir,`f${String(f).padStart(5,"0")}.jpg`),type:"jpeg",quality:82});
    if (f%50===0) console.log("frame",f,"/",totalFrames,((Date.now()-tRender)/1000).toFixed(0)+"s");
  }
}
await browser.close();
console.log("frames done",totalFrames);

const music = await ensureMusicFile("cinematic-wide");
const whoosh = await ensureSfxFile("whoosh");
const narrList=path.join(WORK,"narr.txt");
fs.writeFileSync(narrList, ACTIVE.map((s,i)=>{
  const padded=path.join(WORK,`pad-${String(i).padStart(2,"0")}.wav`);
  execFileSync("ffmpeg",["-y","-v","error","-i",s.wav,"-af",`adelay=400|400,apad,atrim=0:${s.dur.toFixed(3)}`,"-ar","48000","-ac","1",padded]);
  return `file '${padded}'`;
}).join("\n"));
const narrAll=path.join(WORK,"narration.wav");
execFileSync("ffmpeg",["-y","-v","error","-f","concat","-safe","0","-i",narrList,"-c:a","pcm_s16le",narrAll]);

const out=path.join(HERE,"world-3d-v3-proof.mp4");
const whooshInputs=ACTIVE.slice(1).map(()=>["-i",whoosh]).flat();
const whooshFilter=ACTIVE.slice(1).map((s,k)=>
  `[${k+3}:a]adelay=${Math.round(s.start*1000)}|${Math.round(s.start*1000)},volume=0.15[w${k}]`).join(";");
const wLabels=ACTIVE.slice(1).map((_,k)=>`[w${k}]`).join("");
execFileSync("ffmpeg",["-y","-v","error",
  "-framerate",String(FPS),"-i",path.join(framesDir,"f%05d.jpg"),
  "-i",narrAll,"-i",music,...whooshInputs,
  "-filter_complex",
  `[2:a]atrim=0:${TOTAL.toFixed(3)},volume=0.16,afade=t=in:d=1.2,afade=t=out:st=${(TOTAL-2.2).toFixed(2)}:d=2.2[mus];`+
  `[1:a]volume=1.0[narr];${whooshFilter};`+
  `[narr][mus]${wLabels}amix=inputs=${2+ACTIVE.length-1}:duration=first:dropout_transition=0:normalize=0,`+
  `loudnorm=I=-16:TP=-1.5:LRA=11[aout]`,
  "-vf","scale=720:1280:flags=lanczos,eq=contrast=1.04:saturation=1.08:brightness=0.008","-map","0:v","-map","[aout]","-c:v","libx264","-pix_fmt","yuv420p","-crf","20","-preset","medium",
  "-c:a","aac","-b:a","128k","-shortest",out],{stdio:"inherit"});
console.log("OUT",out,"dur",probe(out).toFixed(1),"MB",(fs.statSync(out).size/1048576).toFixed(1));
