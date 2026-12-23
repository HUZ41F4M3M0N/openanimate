// Visual Premium (9.5 plan Step 1, 2026-12-23) — original.
// Bright saturated colour-script presets, text safe-zone + auto-fit,
// pose/expression variety (no repeat), compact both-script captions,
// huge bold hook in first second, catchlight/negative-space rules.
// Pure deterministic helpers; templates.mjs wires them into render.
export const SAFE_ZONE = { left: 72, right: 72, top: 64, bottom: 150, width: 1080, height: 1920 };
export const COLOUR_SCRIPTS = [
  { id:"chai-bright", sky:["#2FA8FF","#8FE3FF","#E8FAFF"], accent:"#FF3446", accent2:"#FFC400", ink:"#201838", card:"#FFFFFF", captionBg:"rgba(24,20,48,.92)" },
  { id:"mango-pop", sky:["#FF8A1E","#FFC94D","#FFF3C4"], accent:"#7B2CBF", accent2:"#00A896", ink:"#2A1230", card:"#FFFFFF", captionBg:"rgba(42,18,48,.92)" },
  { id:"mint-fresh", sky:["#00B4A2","#7CF2D3","#E6FFF6"], accent:"#FF5D8F", accent2:"#FFC400", ink:"#06332E", card:"#FFFFFF", captionBg:"rgba(6,51,46,.92)" },
  { id:"berry-bold", sky:["#7B2CBF","#C77DFF","#F3E8FF"], accent:"#FFC400", accent2:"#2EE6A8", ink:"#241038", card:"#FFFFFF", captionBg:"rgba(36,16,56,.92)" },
  { id:"sky-candy", sky:["#3A86FF","#90E0FF","#EAF7FF"], accent:"#FF006E", accent2:"#FFBE0B", ink:"#14213D", card:"#FFFFFF", captionBg:"rgba(20,33,61,.92)" },
  { id:"sunset-warm", sky:["#FF6B35","#FFB35C","#FFE8C2"], accent:"#3A86FF", accent2:"#FF006E", ink:"#331A12", card:"#FFFFFF", captionBg:"rgba(51,26,18,.92)" },
];
export const colourScript = (id) => COLOUR_SCRIPTS.find(c=>c.id===id) || COLOUR_SCRIPTS[0];
// Estimate rendered width (bold sans ~0.62em avg, Nastaliq/Devanagari wider)
export function estimateTextWidth(text, fontSize, script="latin"){
  const f = script==="ur" ? 0.78 : script==="hi" ? 0.72 : 0.74;
  return [...String(text)].length * fontSize * f;
}
export function fitFontSize(text, {maxSize=124, minSize=40, maxWidth=SAFE_ZONE.width-SAFE_ZONE.left-SAFE_ZONE.right, script="latin"}={}){
  let s=maxSize;
  while(s>minSize && estimateTextWidth(text,s,script)>maxWidth) s-=2;
  return s;
}
export function safeBox(box, zone=SAFE_ZONE){
  const x0=Math.max(zone.left, box[0]), y0=Math.max(zone.top, box[1]);
  const x1=Math.min(zone.width-zone.right, box[2]), y1=Math.min(zone.height-zone.bottom, box[3]);
  return [x0,y0,Math.max(x0+10,x1),Math.max(y0+10,y1)];
}
export const POSE_CYCLE = ["point","wave","think","surprised","celebrate","idle","point","celebrate"];
export const EXPR_CYCLE = ["wow","grin","think","wow","happy-eyes","smile","grin","happy-eyes"];
export const CAMERA_CYCLE = ["wide","close-up","medium","over-shoulder","medium","close-up","wide","medium"];
// No adjacent repeat pose/expression/camera; explicit scene values kept
// unless they repeat previous (then rotated to next in cycle).
export function planPoseVariety(scenes=[]){
  let prevPose=null, prevExpr=null, prevCam=null;
  return scenes.map((s,i)=>{
    const poseAlias={pour:"point",count:"point",shrug:"surprised",thumb:"celebrate",jump:"celebrate"};
    let pose=poseAlias[s.pose]||(POSE_CYCLE.includes(s.pose)?s.pose:POSE_CYCLE[i%POSE_CYCLE.length]);
    if(pose===prevPose) pose=POSE_CYCLE[(POSE_CYCLE.indexOf(pose)+1)%POSE_CYCLE.length]||"wave";
    const exprAlias={proud:"grin",shock:"wow",happy:"happy-eyes"};
    let expression=exprAlias[s.expression]||(EXPR_CYCLE.includes(s.expression)?s.expression:EXPR_CYCLE[i%EXPR_CYCLE.length]);
    if(expression===prevExpr) expression=EXPR_CYCLE[(EXPR_CYCLE.indexOf(expression)+1)%EXPR_CYCLE.length]||"happy";
    let camera=s.camera||CAMERA_CYCLE[i%CAMERA_CYCLE.length];
    if(camera===prevCam) camera=CAMERA_CYCLE[(CAMERA_CYCLE.indexOf(camera)+1)%CAMERA_CYCLE.length];
    prevPose=pose; prevExpr=expression; prevCam=camera;
    return {pose,expression,camera,catchlight:true,negativeSpace:"top-third",kineticType:i===0?"hook-pop":"stagger-pop"};
  });
}
// Compact caption: both scripts, height capped (~11% frame vs v2 ~15%)
export function captionMetrics(w=1080,h=1920){
  return {x:64,y:h-372,w:w-128,height:212,urduSize:42,hindiSize:40,urduY:h-286,hindiY:h-196,footerY:h-118,maxHeightRatio:212/h};
}
export function hookPlan(lines=[]){
  return lines.map((line,i)=>({line,size:fitFontSize(line,{maxSize:i===lines.length-1?150:132,minSize:64}),delay:i*0.14,completeBy:0.14*(lines.length-1)+0.45}));
}
// --- Eyes/Ears/Mouth QA fixes (2026-12-23, Bansi v3 audit) ---
// Pacing: voice must start almost immediately. v3 padded 1s before +
// 1s after every narration line (16s dead air in 59s, hook silent).
// Premium pacing caps lead-in at 0.35s and tail at 0.6s.
export function pacingPlan(narrationDurations=[], {leadIn=0.25, tail=0.55}={}){
  const lead=Math.min(Math.max(leadIn,0),0.35), tl=Math.min(Math.max(tail,0),0.6);
  let start=0;
  const scenes=narrationDurations.map((d,i)=>{
    const dur=lead+d+tl;
    const s={scene:i,start,voiceStart:start+lead,voiceEnd:start+lead+d,end:start+dur,duration:dur};
    start+=dur; return s;
  });
  return {scenes,total:start,leadIn:lead,tail:tl,deadAir:scenes.length*(lead+tl)};
}
// Pop-in must never render tiny/illegible text or a full-size empty
// card (v3 scene starts showed both). Scale floors at 0.72 and the
// card grows with its text.
export function popScale(p,{min=0.72}={}){
  const c=Math.min(1,Math.max(0,p));
  const back=1+2.9*Math.pow(c-1,3)+1.9*Math.pow(c-1,2);
  return Math.max(min,Math.min(1.06,back));
}
// Count-ups must stay arithmetically true mid-animation: snap to the
// step (e.g. cups x Rs80 only ever shows multiples of 80) and land
// exactly on target.
export function countUp(target,p,{step=1}={}){
  const c=Math.min(1,Math.max(0,p));
  if(c>=1) return target;
  const eased=1-Math.pow(1-c,3);
  return Math.min(target,Math.floor((target*eased)/step)*step);
}
export function pairedCountUp(units,unitPrice,p){
  const u=countUp(units,p,{step:1});
  return {units:u,amount:u*unitPrice};
}
// Captions must cover the narration, not summarise it (v3 captions
// were short summaries while voice said more). Coverage = caption
// words / narration words for the same script; premium wants >=0.8
// (numbers may be digits in captions, words in narration).
export function captionCoverage(narration="",caption=""){
  const words=(s)=>String(s).split(/\s+/).filter(Boolean).length;
  const n=words(narration); if(!n) return 1;
  return Math.min(1,words(caption)/n);
}
// Mouth: during the voice window the mouth must move (viseme track),
// during lead/tail it rests. Static expression mouth = kami.
export function mouthWindow(sceneTiming){
  return {moveFrom:sceneTiming.voiceStart,moveTo:sceneTiming.voiceEnd,
    restBefore:sceneTiming.voiceStart-sceneTiming.start,
    restAfter:sceneTiming.end-sceneTiming.voiceEnd};
}
export const VISUAL_PREMIUM_CSS = `
  #stage.visual-premium { --vp-accent:#FF3446; --vp-accent2:#FFC400; --vp-ink:#201838; }
  #stage.visual-premium .headline { font-size:118px; line-height:1.04; font-weight:900; letter-spacing:-1.5px;
    max-width:936px; overflow-wrap:break-word; text-wrap:balance; }
  #stage.visual-premium .explainer { padding:170px 72px 0; }
  #stage.visual-premium #captions { left:64px; right:64px; bottom:150px; padding:18px 28px 14px;
    background:rgba(24,20,48,.92); border:4px solid var(--vp-accent2); border-radius:32px;
    max-height:212px; overflow:hidden; }
  #stage.visual-premium #captions .card-words { font-size:58px; line-height:1.18; max-width:880px; }
  #stage.visual-premium #captions .card-words[dir="rtl"] { font-size:56px; line-height:1.72; }
  #stage.visual-premium #captions .card-words[lang="hi"] { font-size:54px; line-height:1.42; }
  #stage.visual-premium #reels-hook { left:72px; right:72px; top:72px; padding:34px 40px 40px; }
  #stage.visual-premium #reels-hook .hook-text { font-size:118px; line-height:1.02; font-weight:900;
    overflow-wrap:break-word; text-wrap:balance; }
  #stage.visual-premium .pip-wrap { filter:drop-shadow(0 22px 22px rgba(32,24,54,.35)); }
`;
export function checkVisualPremium(){
  const v=planPoseVariety(Array.from({length:8},()=>({})));
  const noRepeat=v.every((x,i)=>i===0||x.pose!==v[i-1].pose);
  const hook=hookPlan(["150 CUP CHAI","30 DIN MEIN","KITNA??"]);
  const pacing=pacingPlan([6.1,5.4,5.0]);
  const pair=pairedCountUp(150,80,0.37);
  const ok=COLOUR_SCRIPTS.length>=6 && noRepeat && hook.at(-1).completeBy<=1.0 &&
    fitFontSize("Aap ke sheher mein cup kitne ka?",{maxSize:68})<=68 &&
    captionMetrics().maxHeightRatio<0.12 && safeBox([0,0,1200,2000])[2]===1008 &&
    pacing.leadIn<=0.35 && pacing.deadAir<=0.95*3 && popScale(0)>=0.72 &&
    pair.amount===pair.units*80 && countUp(105000,1,{step:3500})===105000 &&
    captionCoverage("ek do teen chaar paanch","ek do teen chaar")===0.8;
  return {ok, detail:`${COLOUR_SCRIPTS.length} colour-scripts, pose-variety, safe-zone auto-fit, compact captions, hook<1s, tight pacing, pop-floor, true count-ups, caption coverage`};
}
