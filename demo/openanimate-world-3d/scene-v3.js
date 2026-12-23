import * as THREE from 'three';
const D = window.__DATA;
const canvas = document.getElementById('gl');
const renderer = new THREE.WebGLRenderer({canvas, antialias:true});
renderer.setSize(600,1067,false) // SwiftShader budget; encoded up to 720x1280; renderer.setPixelRatio(1);
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.VSMShadowMap; // blurred soft shadows; blob/contact shadows carry grounding
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.06;
const camera = new THREE.PerspectiveCamera(54,1080/1920,0.1,300);
const rnd=(s)=>{const x=Math.sin(s*127.1+311.7)*43758.5453;return x-Math.floor(x);};
const V3=(x,y,z)=>new THREE.Vector3(x,y,z);

// ---------- procedural canvas textures (detail, not flat colour) ----------
function ctex(w,h,draw,rx=1,ry=1){const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);
 const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(rx,ry);t.anisotropy=8;return t;}
function grain(x,w,h,n,alpha,seed=1){for(let i=0;i<n;i++){const gv=rnd(seed+i)>0.5?255:0;x.fillStyle=`rgba(${gv},${gv},${gv},${alpha*rnd(seed+i*3)})`;
 x.fillRect(rnd(seed+i*4)*w,rnd(seed+i*5)*h,2,2);}}
function weather(x,w,h,seed=1,amt=1){ // original procedural weathering: streaks, stains, cracks, rust, edge grime
 for(let i=0;i<26*amt;i++){const px=rnd(seed+i*3)*w,py=rnd(seed+i*5)*h,len=30+rnd(seed+i*7)*170;
  const gr=x.createLinearGradient(px,py,px,py+len);
  gr.addColorStop(0,`rgba(38,34,28,${.10+rnd(seed+i)*.16})`);gr.addColorStop(1,'rgba(38,34,28,0)');
  x.fillStyle=gr;x.fillRect(px,py,2+rnd(seed+i*11)*13,len);}
 for(let i=0;i<18*amt;i++){x.fillStyle=`rgba(${rnd(seed+i)>.72?'122,72,38':'30,32,30'},${.05+rnd(seed+i*2)*.13})`;
  x.beginPath();x.ellipse(rnd(seed+i*4)*w,rnd(seed+i*6)*h,8+rnd(seed+i*8)*46,5+rnd(seed+i*9)*24,rnd(seed+i)*3,0,7);x.fill();}
 x.strokeStyle='rgba(35,32,28,.20)';for(let i=0;i<5*amt;i++){x.lineWidth=.7+rnd(seed+i)*1.4;x.beginPath();
  let px=rnd(seed+i*13)*w,py=rnd(seed+i*17)*h;x.moveTo(px,py);
  for(let k=0;k<6;k++){px+=(rnd(seed+i*19+k)-.5)*54;py+=rnd(seed+i*23+k)*34;x.lineTo(px,py);}x.stroke();}
 const bg=x.createLinearGradient(0,h*.82,0,h);bg.addColorStop(0,'rgba(20,18,14,0)');bg.addColorStop(1,`rgba(20,18,14,${.24*amt})`);
 x.fillStyle=bg;x.fillRect(0,h*.82,w,h*.18);}
const grassTex=ctex(512,512,(x,w,h)=>{x.fillStyle='#4d9b47';x.fillRect(0,0,w,h);
 for(let i=0;i<9000;i++){x.strokeStyle=`hsl(${95+rnd(i)*40},55%,${26+rnd(i*2)*24}%)`;const px=rnd(i*3)*w,py=rnd(i*4)*h;
 x.beginPath();x.moveTo(px,py);x.lineTo(px+(rnd(i*5)-.5)*5,py-5-rnd(i*6)*7);x.stroke();}},8,8);
const roadTex=ctex(256,512,(x,w,h)=>{x.fillStyle='#33373d';x.fillRect(0,0,w,h);grain(x,w,h,2600,.16,7);
 x.fillStyle='#e8e4d8';x.fillRect(8,0,6,h);x.fillRect(w-14,0,6,h);
 x.fillStyle='rgba(255,209,102,.88)';for(let y=10;y<h;y+=86)x.fillRect(w/2-5,y,10,48);weather(x,w,h,71,.85);},1,6);
const paveTex=ctex(512,512,(x,w,h)=>{x.fillStyle='#b8b0a2';x.fillRect(0,0,w,h);grain(x,w,h,5000,.12,11);
 x.strokeStyle='rgba(70,64,54,.55)';x.lineWidth=4;for(let i=0;i<=4;i++){x.beginPath();x.moveTo(i*128,0);x.lineTo(i*128,h);x.stroke();
 x.beginPath();x.moveTo(0,i*128);x.lineTo(w,i*128);x.stroke();}weather(x,w,h,73,.75);},6,6);
const woodTex=ctex(512,512,(x,w,h)=>{x.fillStyle='#9a6a42';x.fillRect(0,0,w,h);
 for(let p=0;p<6;p++){x.fillStyle=`hsl(27,42%,${30+rnd(p)*12}%)`;x.fillRect(0,p*86,w,84);
  for(let i=0;i<46;i++){x.strokeStyle=`rgba(60,32,12,${.12+rnd(p*50+i)*.2})`;x.beginPath();
   const y=p*86+rnd(p*90+i)*80;x.moveTo(0,y);x.bezierCurveTo(w*.3,y+4,w*.7,y-4,w,y+2);x.stroke();}}},4,4);
const marbleTex=ctex(512,512,(x,w,h)=>{x.fillStyle='#e9e6df';x.fillRect(0,0,w,h);
 for(let i=0;i<26;i++){x.strokeStyle=`rgba(120,125,135,${.15+rnd(i)*.3})`;x.lineWidth=1+rnd(i*2)*2;x.beginPath();
  let px=rnd(i*3)*w,py=0;x.moveTo(px,py);while(py<h){px+=(rnd(i+py)-.5)*70;py+=44;x.lineTo(px,py);}x.stroke();}
 x.strokeStyle='rgba(90,90,90,.5)';x.lineWidth=3;x.strokeRect(0,0,w,h);x.beginPath();x.moveTo(w/2,0);x.lineTo(w/2,h);x.stroke();},4,4);
function wallTex(base,seed=3){return ctex(512,512,(x,w,h)=>{x.fillStyle=base;x.fillRect(0,0,w,h);grain(x,w,h,7000,.07,seed);
 weather(x,w,h,seed+40,.32);},2,2);}
// Interior-mapping style facade: each window is a little room (lamp, sofa, curtains, plant, person silhouette)
function facadeTex(base,floors,cols,lit,seed,sign){
 return ctex(512,768,(x,w,h)=>{x.fillStyle=base;x.fillRect(0,0,w,h);grain(x,w,h,9000,.08,seed);
 weather(x,w,h,seed+90,.75);
 const vg=x.createLinearGradient(0,0,0,h);vg.addColorStop(0,'rgba(255,246,224,.20)');vg.addColorStop(.55,'rgba(255,255,255,0)');vg.addColorStop(1,'rgba(10,10,18,.28)');x.fillStyle=vg;x.fillRect(0,0,w,h);
 // subtle floor bands + grime at base
 for(let f=0;f<floors;f++){x.fillStyle='rgba(0,0,0,.13)';x.fillRect(0,(f+1)*h/floors-3,w,3);}
 const gw=w/cols,gh=h/floors;
 for(let f=0;f<floors;f++)for(let c=0;c<cols;c++){
  const px=c*gw+gw*.2,py=f*gh+gh*.18,pw=gw*.6,ph=gh*.62,r=rnd(seed+f*31+c*7);
  x.fillStyle='rgba(0,0,0,.55)';x.fillRect(px-4,py-4,pw+8,ph+8); // recessed reveal
  x.fillStyle='rgba(255,255,255,.28)';x.fillRect(px-4,py+ph+2,pw+8,3);
  const isLit=r<lit;
  const grad=x.createLinearGradient(px,py,px,py+ph);
  if(isLit){const warm=['#ffe9b8','#ffd9a0','#fff3d0','#ffc98a'][Math.floor(r*40)%4];
   grad.addColorStop(0,warm);grad.addColorStop(1,'#d9822e');}
  else{grad.addColorStop(0,'#9fc6dd');grad.addColorStop(.55,'#5d84a0');grad.addColorStop(1,'#33475c');}
  x.fillStyle=grad;x.fillRect(px,py,pw,ph);
  if(isLit){ // room interior: back wall, floor, lamp glow, sofa/table silhouettes, curtains
   x.fillStyle='rgba(120,64,20,.55)';x.fillRect(px,py+ph*.72,pw,ph*.28);
   x.fillStyle='rgba(90,40,60,.8)';const sw=pw*(.34+r*.3);x.fillRect(px+pw*.08,py+ph*.55,sw,ph*.2);
   x.fillRect(px+pw*.08,py+ph*.46,sw*.22,ph*.14);x.fillRect(px+pw*.08+sw*.78,py+ph*.46,sw*.22,ph*.14);
   const lx=px+pw*(.68+r*.2);const lg=x.createRadialGradient(lx,py+ph*.34,2,lx,py+ph*.34,pw*.42);
   lg.addColorStop(0,'rgba(255,250,210,.95)');lg.addColorStop(1,'rgba(255,200,90,0)');x.fillStyle=lg;x.fillRect(px,py,pw,ph);
   x.fillStyle='#fff6d8';x.beginPath();x.moveTo(lx-7,py+ph*.4);x.lineTo(lx+7,py+ph*.4);x.lineTo(lx+4,py+ph*.26);x.lineTo(lx-4,py+ph*.26);x.fill();
   x.fillStyle='rgba(60,30,20,.9)';x.fillRect(lx-1,py+ph*.4,2,ph*.3);
   if(r>.45){x.fillStyle='rgba(40,26,34,.85)';const hx=px+pw*(.3+r*.35); // person silhouette
    x.beginPath();x.arc(hx,py+ph*.52,pw*.07,0,7);x.fill();x.fillRect(hx-pw*.07,py+ph*.58,pw*.14,ph*.2);}
   x.fillStyle='rgba(150,50,60,.75)';x.fillRect(px,py,pw*.13,ph);x.fillRect(px+pw*.87,py,pw*.13,ph);
  } else { // glass reflection streak + skyline hint
   x.fillStyle='rgba(255,255,255,.28)';x.beginPath();x.moveTo(px+pw*.15,py+ph);x.lineTo(px+pw*.55,py);
   x.lineTo(px+pw*.78,py);x.lineTo(px+pw*.38,py+ph);x.fill();
   x.fillStyle='rgba(20,34,48,.5)';x.fillRect(px,py+ph*.78,pw,ph*.22);
   if(r>.62){x.fillStyle='rgba(238,240,238,.82)';const bh=ph*(.3+r*.4);x.fillRect(px+3,py+3,pw-6,bh);
    x.fillStyle='rgba(90,100,110,.5)';for(let by=py+9;by<py+bh;by+=7)x.fillRect(px+3,by,pw-6,2);} // blinds
  }
  x.strokeStyle='#2c2c30';x.lineWidth=5;x.strokeRect(px,py,pw,ph);
  x.lineWidth=3;x.beginPath();x.moveTo(px+pw/2,py);x.lineTo(px+pw/2,py+ph);x.stroke();
  x.fillStyle='rgba(255,255,255,.4)';x.fillRect(px-3,py+ph,pw+6,4); // sill
  x.fillStyle='rgba(0,0,0,.30)';x.fillRect(px-3,py+ph+4,pw+6,5); // sill cast shadow
  if(r>.8){x.fillStyle='#7a4a34';x.fillRect(px+pw*.6,py+ph-9,pw*.24,9);
   x.fillStyle='#2e7d32';x.beginPath();x.arc(px+pw*.72,py+ph-14,pw*.13,0,7);x.fill();} // sill plant
 }
 if(sign){x.fillStyle='#17203a';x.fillRect(26,18,w-52,64);x.strokeStyle='#ffd166';x.lineWidth=4;x.strokeRect(26,18,w-52,64);
  x.fillStyle='#ffe9b8';x.font='800 40px Inter, sans-serif';x.textAlign='center';x.fillText(sign,w/2,62);}
 const bg=x.createLinearGradient(0,h*.86,0,h);bg.addColorStop(0,'rgba(0,0,0,0)');bg.addColorStop(1,'rgba(0,0,0,.4)');
 x.fillStyle=bg;x.fillRect(0,h*.86,w,h*.14);});}
function facadeEmissive(floors,cols,lit,seed){return ctex(512,768,(x,w,h)=>{
 x.fillStyle='#000';x.fillRect(0,0,w,h);const gw=w/cols,gh=h/floors;
 for(let f=0;f<floors;f++)for(let c=0;c<cols;c++){const r=rnd(seed+f*31+c*7);if(r>=lit)continue;
  const px=c*gw+gw*.2,py=f*gh+gh*.18,pw=gw*.6,ph=gh*.62;
  const g=x.createLinearGradient(px,py,px,py+ph);g.addColorStop(0,'#ffdf9e');g.addColorStop(1,'#b85e14');
  x.fillStyle=g;x.fillRect(px,py,pw,ph);}});}
let _blobTex=null;
function blobShadow(g,x,z,rx,rz,op=.34,y=.018){if(!_blobTex)_blobTex=ctex(128,128,(cx,w,h)=>{
  const gr=cx.createRadialGradient(64,64,4,64,64,62);gr.addColorStop(0,'rgba(8,10,16,.92)');
  gr.addColorStop(.55,'rgba(8,10,16,.45)');gr.addColorStop(1,'rgba(8,10,16,0)');
  cx.fillStyle=gr;cx.fillRect(0,0,w,h);});
 const m=new THREE.Mesh(new THREE.PlaneGeometry(rx*2,rz*2),
  new THREE.MeshBasicMaterial({map:_blobTex,transparent:true,opacity:op,depthWrite:false}));
 m.rotation.x=-Math.PI/2;m.position.set(x,y,z);m.renderOrder=2;g.add(m);return m;}
function signTex(text,bg='#17203a',fg='#ffe9b8'){return ctex(512,128,(x,w,h)=>{x.fillStyle=bg;x.fillRect(0,0,w,h);
 x.strokeStyle=fg;x.lineWidth=6;x.strokeRect(8,8,w-16,h-16);x.fillStyle=fg;x.font='800 56px Inter, sans-serif';
 x.textAlign='center';x.textBaseline='middle';x.fillText(text,w/2,h/2+2);});}
function awningTex(a,b){return ctex(256,128,(x,w,h)=>{for(let i=0;i<8;i++){x.fillStyle=i%2?a:b;x.fillRect(i*32,0,32,h);}
 grain(x,w,h,900,.08,5);weather(x,w,h,97,.35);},3,1);}
function earthTex(){return ctex(1024,512,(x,w,h)=>{
 const oc=x.createLinearGradient(0,0,0,h);oc.addColorStop(0,'#4a90c4');oc.addColorStop(.5,'#0f4f8f');oc.addColorStop(1,'#4a90c4');
 x.fillStyle=oc;x.fillRect(0,0,w,h);
 // stylised continents (original blobs, recognisable layout)
 const land=(pts,fill)=>{x.fillStyle=fill;x.beginPath();x.moveTo(pts[0][0]*w,pts[0][1]*h);
  for(let i=1;i<pts.length;i++){const [px,py]=pts[i],[qx,qy]=pts[i-1];
   x.quadraticCurveTo(qx*w,qy*h,(px+qx)/2*w,(py+qy)/2*h);}x.closePath();x.fill();};
 const G='#2e8a3e',T='#b8913f',D='#1e6b34';
 land([[.03,.30],[.10,.18],[.20,.14],[.27,.20],[.30,.30],[.26,.40],[.20,.44],[.15,.40],[.10,.44],[.05,.40]],G); // N America
 land([[.20,.50],[.27,.48],[.31,.58],[.28,.76],[.24,.86],[.21,.72],[.19,.58]],D); // S America
 land([[.45,.24],[.52,.16],[.58,.20],[.56,.30],[.50,.33],[.46,.30]],T); // Europe
 land([[.46,.36],[.56,.34],[.61,.46],[.58,.66],[.53,.76],[.49,.64],[.45,.50]],T); // Africa
 land([[.58,.18],[.74,.12],[.88,.18],[.90,.30],[.82,.38],[.76,.34],[.72,.46],[.68,.36],[.62,.34],[.58,.28]],G); // Asia
 land([[.66,.44],[.72,.46],[.70,.58],[.67,.54]],D); // SE Asia
 land([[.80,.62],[.90,.60],[.93,.70],[.86,.76],[.80,.70]],T); // Australia
 for(let i=0;i<2600;i++){x.fillStyle=`rgba(255,255,255,${.05+rnd(i)*.12})`;
  x.beginPath();x.ellipse(rnd(i*2)*w,rnd(i*3)*h,8+rnd(i*4)*36,3+rnd(i*5)*8,rnd(i)*3,0,7);x.fill();}
 x.fillStyle='rgba(255,255,255,.92)';x.fillRect(0,0,w,16);x.fillRect(0,h-20,w,20);grain(x,w,h,3000,.05,9);});}
function cloudTex(){return ctex(1024,512,(x,w,h)=>{x.clearRect(0,0,w,h);
 for(let i=0;i<340;i++){const px=rnd(i*2)*w,py=rnd(i*3)*h,r=14+rnd(i*4)*52;
  const g=x.createRadialGradient(px,py,2,px,py,r);g.addColorStop(0,'rgba(255,255,255,.75)');g.addColorStop(1,'rgba(255,255,255,0)');
  x.fillStyle=g;x.beginPath();x.arc(px,py,r,0,7);x.fill();}});}

// ---------- geometry helpers ----------
const M=(c,r=.85,m=0)=>new THREE.MeshStandardMaterial({color:c,roughness:r,metalness:m});
const MT=(tex,r=.9,bump=.035)=>new THREE.MeshStandardMaterial({map:tex,roughness:r,bumpMap:tex,bumpScale:bump});
function box(g,w,h,d,mat,x=0,y=0,z=0,ry=0){const o=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mat);
 o.position.set(x,y,z);o.rotation.y=ry;o.castShadow=true;o.receiveShadow=true;g.add(o);return o;}
function cyl(g,rt,rb,h,mat,x=0,y=0,z=0,seg=14){const o=new THREE.Mesh(new THREE.CylinderGeometry(rt,rb,h,seg),mat);
 o.position.set(x,y,z);o.castShadow=true;o.receiveShadow=true;g.add(o);return o;}
function sph(g,r,mat,x=0,y=0,z=0,sx=1,sy=1,sz=1){const o=new THREE.Mesh(new THREE.SphereGeometry(r,20,16),mat);
 o.position.set(x,y,z);o.scale.set(sx,sy,sz);o.castShadow=true;o.receiveShadow=true;g.add(o);return o;}
function cone(g,r,h,mat,x=0,y=0,z=0){const o=new THREE.Mesh(new THREE.ConeGeometry(r,h,16),mat);
 o.position.set(x,y,z);o.castShadow=true;o.receiveShadow=true;g.add(o);return o;}
function plane(g,w,h,mat,x=0,y=0,z=0,rx=-Math.PI/2){const o=new THREE.Mesh(new THREE.PlaneGeometry(w,h),mat);
 o.position.set(x,y,z);o.rotation.x=rx;o.receiveShadow=true;g.add(o);return o;}
let _glowTex=null;
function glowSprite(color,scale,opacity=.55){if(!_glowTex)_glowTex=ctex(128,128,(x,w,h)=>{
  const g=x.createRadialGradient(64,64,2,64,64,64);
  g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(.32,'rgba(255,220,150,.55)');
  g.addColorStop(.68,'rgba(255,170,90,.16)');g.addColorStop(1,'rgba(255,140,70,0)');
  x.fillStyle=g;x.fillRect(0,0,w,h);});
 const s=new THREE.Sprite(new THREE.SpriteMaterial({map:_glowTex,color,transparent:true,opacity,depthWrite:false,
 blending:THREE.AdditiveBlending}));s.scale.set(scale,scale,1);s.renderOrder=7;return s;}
function bloomHalo(parent,x,y,z,scale,color=0xffb37a,opacity=.16){ // bloom + warm halation approximation
 const core=glowSprite(color,scale,opacity);core.position.set(x,y,z);parent.add(core);
 const halo=glowSprite(0xff8a5c,scale*2.15,opacity*.42);halo.position.set(x,y,z-.02);parent.add(halo);return core;}
let _softDot=null;
function softDotTex(){if(!_softDot)_softDot=ctex(64,64,(x,w,h)=>{
  const g=x.createRadialGradient(32,32,1,32,32,30);g.addColorStop(0,'rgba(255,255,255,1)');
  g.addColorStop(.45,'rgba(255,244,210,.55)');g.addColorStop(1,'rgba(255,240,200,0)');
  x.fillStyle=g;x.fillRect(0,0,w,h);});return _softDot;}
let _cloudTex=null;
function cloudSprite(scale,opacity=.45,tint=0xffffff){if(!_cloudTex)_cloudTex=ctex(512,256,(x,w,h)=>{
  x.clearRect(0,0,w,h);
  for(let i=0;i<46;i++){const px=54+rnd(i*3)*(w-108),py=92+rnd(i*5)*66-Math.sin((px/w)*Math.PI)*34;
   const r=26+rnd(i*7)*58;const g=x.createRadialGradient(px,py-r*.28,2,px,py,r);
   g.addColorStop(0,'rgba(255,255,255,.82)');g.addColorStop(.58,'rgba(244,248,252,.38)');
   g.addColorStop(1,'rgba(226,236,246,0)');x.fillStyle=g;
   x.beginPath();x.ellipse(px,py,r*1.28,r*.62,0,0,7);x.fill();}
  const shade=x.createLinearGradient(0,h*.48,0,h*.86);shade.addColorStop(0,'rgba(120,145,175,0)');
  shade.addColorStop(1,'rgba(110,138,170,.30)');x.fillStyle=shade;x.fillRect(0,h*.48,w,h*.4);});
 const s=new THREE.Sprite(new THREE.SpriteMaterial({map:_cloudTex,color:tint,transparent:true,
  opacity,depthWrite:false,fog:false}));s.scale.set(scale,scale*.46,1);s.renderOrder=1;return s;}
let _ringTex=null;
function flareDisc(scale,opacity,color=0xffe0b0){if(!_ringTex)_ringTex=ctex(256,256,(x,w,h)=>{
  x.clearRect(0,0,w,h);for(const [r,lw,a] of[[92,10,.5],[70,4,.35],[112,3,.28]]){
   x.strokeStyle=`rgba(255,255,255,${a})`;x.lineWidth=lw;x.beginPath();x.arc(128,128,r,0,7);x.stroke();}
  const g=x.createRadialGradient(128,128,2,128,128,70);g.addColorStop(0,'rgba(255,255,255,.55)');
  g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,w,h);});
 const s=new THREE.Sprite(new THREE.SpriteMaterial({map:_ringTex,color,transparent:true,opacity,
  depthWrite:false,blending:THREE.AdditiveBlending,fog:false}));s.scale.set(scale,scale,1);s.renderOrder=8;return s;}
function glassMat(tint=0xcfe8f2,opacity=.18){ // real-glass approximation: clearcoat + IOR + low roughness, no true transmission pass
 return new THREE.MeshPhysicalMaterial({color:tint,transparent:true,opacity,roughness:.06,metalness:0,
  clearcoat:1,clearcoatRoughness:.08,ior:1.5,envMapIntensity:1.25,side:THREE.DoubleSide,depthWrite:false});}
function glassPane(g,w,h,x,y,z,ry=0,opacity=.15){const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),glassMat(0xd6eef8,opacity));
 m.position.set(x,y,z);m.rotation.y=ry;m.renderOrder=4;g.add(m);
 const streak=new THREE.Mesh(new THREE.PlaneGeometry(w*.22,h*.92),
  new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.06,depthWrite:false,
   blending:THREE.AdditiveBlending,side:THREE.DoubleSide}));
 streak.position.set(x-w*.14*Math.cos(ry),y,z+.035*Math.cos(ry));streak.rotation.y=ry;streak.rotation.z=-.42;
 streak.renderOrder=5;g.add(streak);return m;}

let brickMat=null;
async function loadBrick(){try{const t=await new THREE.TextureLoader().loadAsync(D.brickUrl);
 t.colorSpace=THREE.SRGBColorSpace;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(3,2);
 brickMat=new THREE.MeshStandardMaterial({map:t,roughness:.95});}catch(e){brickMat=MT(wallTex('#8a4a3a',21));}}

// ---------- foliage / terrain effects ----------
let _leafMat=null;
function leafMaterial(){if(_leafMat)return _leafMat;
 const tex=ctex(256,256,(x,w,h)=>{x.clearRect(0,0,w,h);
  for(let i=0;i<54;i++){const px=22+rnd(i*3)*(w-44),py=22+rnd(i*5)*(h-44),len=30+rnd(i*7)*42,ang=rnd(i*11)*6.28;
   x.save();x.translate(px,py);x.rotate(ang);
   x.fillStyle=`hsl(${96+rnd(i*13)*34},52%,${30+rnd(i*17)*24}%)`;
   x.beginPath();x.moveTo(-len/2,0);x.quadraticCurveTo(0,-len*.34,len/2,0);
   x.quadraticCurveTo(0,len*.34,-len/2,0);x.fill();
   x.strokeStyle='rgba(230,255,210,.55)';x.lineWidth=2;x.beginPath();x.moveTo(-len/2,0);x.lineTo(len/2,0);x.stroke();
   x.restore();}});
 _leafMat=new THREE.MeshStandardMaterial({map:tex,alphaTest:.30,side:THREE.DoubleSide,roughness:.92,
  vertexColors:true,emissive:0x2a5c24,emissiveIntensity:.20}); // backlit-leaf translucency approximation
 return _leafMat;}
function leafCards(seed=1,pine=false){const count=pine?12:20,pos=[],uv=[],col=[],nor=[],idx=[];
 const greens=[new THREE.Color(0x2e7d32),new THREE.Color(0x43a047),new THREE.Color(0x66bb4a),new THREE.Color(0x1e5c28)];
 for(let i=0;i<count;i++){let cx,cy,cz;
  if(pine){const hf=rnd(seed+i*3);cy=1.55+hf*2.75;const rr=(1.05-hf*.72)*(.82+rnd(seed+i*5)*.3),a=rnd(seed+i*7)*6.28;
   cx=Math.cos(a)*rr;cz=Math.sin(a)*rr;}
  else{const a=rnd(seed+i*3)*6.28,e=(rnd(seed+i*5)-.5)*1.9,rr=.88+rnd(seed+i*7)*.42;
   cx=Math.cos(a)*Math.cos(e)*rr;cy=2.78+Math.sin(e)*.82;cz=Math.sin(a)*Math.cos(e)*rr;}
  const size=(pine?.52:.68)+rnd(seed+i*11)*.42;
  const eu=new THREE.Euler(rnd(seed+i*13)*3.1,rnd(seed+i*17)*6.28,rnd(seed+i*19)*3.1);
  const m=new THREE.Matrix4().makeRotationFromEuler(eu);
  const c=greens[i%greens.length].clone().offsetHSL(0,0,(rnd(seed+i*23)-.5)*.07);
  const n=new THREE.Vector3(cx,cy-2.7,cz).normalize();
  const base=pos.length/3;
  for(const [lx,ly,u,v] of[[-.5,-.5,0,0],[.5,-.5,1,0],[.5,.5,1,1],[-.5,.5,0,1]]){
   const vtx=new THREE.Vector3(lx*size,ly*size,0).applyMatrix4(m);
   pos.push(cx+vtx.x,cy+vtx.y,cz+vtx.z);uv.push(u,v);col.push(c.r,c.g,c.b);nor.push(n.x,n.y,n.z);}
  idx.push(base,base+1,base+2,base,base+2,base+3);}
 const geo=new THREE.BufferGeometry();
 geo.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
 geo.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
 geo.setAttribute('color',new THREE.Float32BufferAttribute(col,3));
 geo.setAttribute('normal',new THREE.Float32BufferAttribute(nor,3));geo.setIndex(idx);
 const mesh=new THREE.Mesh(geo,leafMaterial());mesh.castShadow=false;mesh.receiveShadow=true;return mesh;}
function terrainPatch(g,w,d,x,z,seed=1,height=.24){ // geometric displacement (not a displacement map)
 const geo=new THREE.PlaneGeometry(w,d,26,18);geo.rotateX(-Math.PI/2);
 const pa=geo.attributes.position,cols=[];
 const c1=new THREE.Color(0x3d7d35),c2=new THREE.Color(0x67a844),c3=new THREE.Color(0x8a7a4a);
 for(let i=0;i<pa.count;i++){const px=pa.getX(i),pz=pa.getZ(i);
  const edge=Math.max(0,1-Math.pow(Math.abs(px)/(w/2),3))*Math.max(0,1-Math.pow(Math.abs(pz)/(d/2),3));
  const n=Math.sin(px*.72+seed)*.42+Math.sin(pz*.58+seed*2)*.34+Math.sin((px+pz)*1.55+seed)*.24;
  pa.setY(i,Math.max(0,(n*.5+.5))*height*edge);
  const c=c1.clone().lerp(c2,.5+n*.5);if(n<-.62)c.lerp(c3,.45);cols.push(c.r,c.g,c.b);}
 geo.setAttribute('color',new THREE.Float32BufferAttribute(cols,3));geo.computeVertexNormals();
 const mesh=new THREE.Mesh(geo,new THREE.MeshStandardMaterial({vertexColors:true,roughness:.98,flatShading:true}));
 mesh.position.set(x,.005,z);mesh.receiveShadow=true;mesh.castShadow=false;g.add(mesh);return mesh;}
function displacedRock(g,x,z,s=1,seed=1){const geo=new THREE.IcosahedronGeometry(.55,2);
 const pa=geo.attributes.position,cols=[];
 const c1=new THREE.Color(0x747c86),c2=new THREE.Color(0xa8a294),c3=new THREE.Color(0x5d7a4a);
 for(let i=0;i<pa.count;i++){const v=new THREE.Vector3(pa.getX(i),pa.getY(i),pa.getZ(i));
  const n=Math.sin(v.x*7+seed)*.35+Math.sin(v.y*9+seed*2)*.3+Math.sin(v.z*8-seed)*.35;
  v.multiplyScalar(1+n*.20);v.y*=.68;pa.setXYZ(i,v.x,v.y,v.z);
  const c=c1.clone().lerp(c2,.5+n*.5);if(v.y>.18&&n>.25)c.lerp(c3,.4);cols.push(c.r,c.g,c.b);}
 geo.setAttribute('color',new THREE.Float32BufferAttribute(cols,3));geo.computeVertexNormals();
 const mesh=new THREE.Mesh(geo,new THREE.MeshStandardMaterial({vertexColors:true,roughness:.97,flatShading:true}));
 mesh.position.set(x,.24*s,z);mesh.scale.setScalar(s);mesh.rotation.y=rnd(seed)*6.28;
 mesh.castShadow=true;mesh.receiveShadow=true;g.add(mesh);blobShadow(g,x-.2,z-.15,.72*s,.55*s,.36,.02);return mesh;}

// ---------- detailed props ----------
function tree(g,x,z,s=1,seed=1,pine=false){const t=new THREE.Group();t.position.set(x,0,z);t.scale.setScalar(s);g.add(t);
 const bark=MT(woodTex,.98,.06);
 const trunk=cyl(t,.08,.19,1.7,bark,0,.85,0,9);trunk.rotation.z=(rnd(seed)-.5)*.09;
 blobShadow(t,-.35,-.3,1.25,1.0,.4);
 if(pine){for(let i=0;i<5;i++){const c=cone(t,1.12-i*.19,1.3,
   new THREE.MeshStandardMaterial({color:new THREE.Color().setHSL(.37,.52,.16+i*.03),emissive:0x143d1c,emissiveIntensity:.14,roughness:.98,flatShading:true}),
   (rnd(seed+i)-.5)*.14,1.55+i*.66,(rnd(seed+i*2)-.5)*.14);c.geometry=new THREE.ConeGeometry(1.12-i*.19,1.3,9);}}
 else{for(let i=0;i<4;i++){const a=i/4*6.28+rnd(seed+i)*1.2;
   const br=cyl(t,.035,.07,1.15,bark,Math.cos(a)*.34,1.95,Math.sin(a)*.34,7);
   br.rotation.set(Math.sin(a)*.72,0,-Math.cos(a)*.72);}
  const greens=[0x1e5c28,0x256b2e,0x2f7d36,0x3d8a42,0x4c9448];
  for(let i=0;i<11;i++){const a=rnd(seed+i)*6.28,r=.25+rnd(seed+i*2)*.72;
   const f=new THREE.Mesh(new THREE.IcosahedronGeometry(.5+rnd(seed+i*3)*.42,1),
    new THREE.MeshStandardMaterial({color:greens[i%5],emissive:greens[i%5],emissiveIntensity:.10,roughness:.98,flatShading:true}));
   f.position.set(Math.cos(a)*r,2.25+rnd(seed+i*4)*1.05,Math.sin(a)*r);
   f.scale.y=.82;f.rotation.set(rnd(i)*3,rnd(i*2)*3,0);f.castShadow=true;f.receiveShadow=true;t.add(f);}}
 t.add(leafCards(seed,pine));
 return t;}
function lampPost(g,x,z,h=3.4,warm=0xffd9a0){const l=new THREE.Group();l.position.set(x,0,z);g.add(l);
 cyl(l,.05,.07,h,M(0x2b2f36,.5,.6),0,h/2,0,8);sph(l,.17,new THREE.MeshStandardMaterial({color:0xfff2cf,emissive:warm,emissiveIntensity:1.5}),0,h+.12,0);
 cone(l,.34,.3,M(0x2b2f36,.5,.6),0,h+.42,0);bloomHalo(l,0,h+.12,0,1.9,warm,.34);return l;}
function building(g,x,z,w,h,d,base,floors,cols,lit,seed,sign,ry=0){const b=new THREE.Group();b.position.set(x,0,z);b.rotation.y=ry;g.add(b);
 const ft=facadeTex(base,floors,cols,lit,seed,sign);
 const sideTex=facadeTex(base,floors,Math.max(2,cols-1),lit*.65,seed+9);
 const side=new THREE.MeshStandardMaterial({map:sideTex,color:0xb6bcc6,roughness:.94,bumpMap:sideTex,bumpScale:.03});
 const front=new THREE.MeshStandardMaterial({map:ft,roughness:.9,bumpMap:ft,bumpScale:.03,
  emissive:0xffffff,emissiveMap:facadeEmissive(floors,cols,lit,seed),emissiveIntensity:lit>.6?.95:.34});
 const body=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),[side,side,M(0x4a4a50),M(0x333333),front,side]);
 blobShadow(b,-w*.14,-d*.1,w*.72,d*.85,.42,.02);
 body.position.y=h/2;body.castShadow=body.receiveShadow=true;b.add(body);
 box(b,w+.35,.28,d+.35,M(0xe8e2d4),0,h+.12,0); // cornice
 box(b,w*.4,.7,d*.4,M(0x9a958c),-w*.18,h+.55,0); // roof plant
 cyl(b,.16,.16,1.1,M(0xb8b4ac,.6,.4),w*.28,h+.7,-d*.2,10); // vent
 // balconies + AC units + pipes (detail that kills the plain-block look)
 for(let f=1;f<floors;f+=2)for(let c=0;c<cols;c++){if(rnd(seed+f*13+c)>.55)continue;
  const bx=-w/2+(c+.5)*w/cols,by=f*h/floors;
  box(b,w/cols*.72,.09,.55,M(0xd8d2c4),bx,by,d/2+.28);
  box(b,w/cols*.72,.42,.05,M(0x3a3f46,.5,.6),bx,by+.25,d/2+.53);
  if(rnd(seed+c+f)>.5)box(b,.42,.34,.24,M(0xc9cdd2,.55,.5),bx+w/cols*.28,by-.55,d/2+.14);}
 cyl(b,.05,.05,h,M(0x8a8f96,.5,.6),w/2-.18,h/2,d/2+.09,8);
 // ground floor: door, step, planters
 box(b,1.05,2.1,.12,M(0x3a2c22,.7),0,1.05,d/2+.06);
 sph(b,.05,M(0xd8b25c,.35,.8),.36,1.05,d/2+.16);
 box(b,1.7,.16,.8,M(0xb8b0a2),0,.08,d/2+.45);
 for(const px of[-w/2+.7,w/2-.7]){cyl(b,.34,.27,.55,M(0xa85f3d),px,.28,d/2+.55,10);
  sph(b,.42,M(0x388e3c,.95),px,.85,d/2+.55,1,.8,1);}
 return b;}
function house(g,x,z,wall,roof,seed,ry=0){const hs=new THREE.Group();hs.position.set(x,0,z);hs.rotation.y=ry;g.add(hs);
 const body=box(hs,4.6,3,4,MT(wallTex(wall,seed)),0,1.5,0);
 const roofM=M(roof,.9);const r1=box(hs,5.2,.16,2.9,roofM,0,3.85,1.08);r1.rotation.x=.62;
 const r2=box(hs,5.2,.16,2.9,roofM,0,3.85,-1.08);r2.rotation.x=-.62;
 box(hs,5.25,.22,.3,M(0x6b4a34),0,4.62,0);
 box(hs,.55,1.15,.55,brickMat||M(0x8a4a3a),1.5,4.35,-.7); // chimney
 const winM=new THREE.MeshStandardMaterial({color:0xffe2ae,emissive:0xffb85c,emissiveIntensity:.85,roughness:.3});
 for(const wx of[-1.45,1.45]){box(hs,1.05,1.15,.1,M(0xffffff),wx,1.85,2.03);box(hs,.88,.98,.12,winM,wx,1.85,2.05);
  box(hs,.07,.98,.14,M(0xffffff),wx,1.85,2.06);box(hs,.88,.07,.14,M(0xffffff),wx,1.85,2.06);
  box(hs,1.2,.3,.4,M(0xa85f3d),wx,1.18,2.18);
  for(let i=0;i<5;i++)sph(hs,.11,M([0xe75480,0xffd166,0xffffff,0xe75480,0xff8c42][i]),wx-.42+i*.21,1.42,2.2);}
 box(hs,1.05,2.15,.12,M(0x5a3a26,.65),0,1.08,2.04);sph(hs,.05,M(0xd8b25c,.3,.85),.36,1.08,2.14);
 const porch=box(hs,2.2,.12,1.1,M(0x6b4a34),0,2.42,2.5);porch.rotation.x=.18;
 for(const px of[-.95,.95])cyl(hs,.06,.06,2.3,M(0xf2ead8),px,1.15,2.95,8);
 blobShadow(hs,-.6,-.4,3.1,2.7,.42,.02);
 const gl=glowSprite(0xffc98a,1.6,.45);gl.position.set(0,2.25,2.35);hs.add(gl);
 return hs;}
function car(g,x,z,color,ry=0){const c=new THREE.Group();c.position.set(x,0,z);c.rotation.y=ry;g.add(c);
 const paint=new THREE.MeshPhysicalMaterial({color,roughness:.32,metalness:.35,clearcoat:.75,clearcoatRoughness:.25});
 blobShadow(c,-.25,-.2,1.75,1.0,.5,.02);
 const body=box(c,2.5,.62,1.24,paint,0,.62,0);body.geometry=new THREE.BoxGeometry(2.5,.62,1.24,2,1,1);
 const cabin=box(c,1.35,.58,1.1,new THREE.MeshPhysicalMaterial({color:0x1c3448,transparent:true,opacity:.92,roughness:.05,metalness:0,clearcoat:1,clearcoatRoughness:.06,ior:1.5,envMapIntensity:1.3}),-.08,1.18,0);cabin.castShadow=false;
 box(c,1.42,.1,1.16,paint,-.08,1.5,0);
 for(const [wx,wz] of[[-.82,.62],[.82,.62],[-.82,-.62],[.82,-.62]]){
  const wheel=cyl(c,.34,.34,.22,M(0x17181c,.9),wx,.34,wz,18);wheel.rotation.x=Math.PI/2;
  const hub=cyl(c,.16,.16,.24,M(0xc9cdd2,.35,.8),wx,.34,wz,12);hub.rotation.x=Math.PI/2;}
 for(const hz of[-.4,.4]){sph(c,.11,new THREE.MeshStandardMaterial({color:0xfff6d8,emissive:0xffe9a8,emissiveIntensity:1.6}),1.26,.68,hz);
  box(c,.06,.13,.3,new THREE.MeshStandardMaterial({color:0xaa2233,emissive:0x881122,emissiveIntensity:.8}),-1.26,.7,hz);}
 box(c,.07,.3,.62,M(0xf2f2ee,.5),-1.27,.48,0); // rear plate
 box(c,.12,.18,1.3,M(0x2b2f36,.5,.5),-1.28,.3,0);box(c,.12,.18,1.3,M(0x2b2f36,.5,.5),1.28,.3,0);
 const gl=glowSprite(0xffe2a8,1.7,.35);gl.position.set(1.55,.65,0);c.add(gl);
 c.userData.wheels=c.children.filter(o=>o.geometry&&o.geometry.type==='CylinderGeometry');
 return c;}
function tableSet(g,x,z,seed,top=0xffffff){const t=new THREE.Group();t.position.set(x,0,z);g.add(t);blobShadow(t,-.25,-.2,1.55,1.35,.4,.02);
 cyl(t,.62,.62,.07,MT(woodTex),0,.78,0,20);cyl(t,.06,.09,.76,M(0x3a3f46,.5,.6),0,.38,0,10);
 cyl(t,.16,.13,.16,M(0xffffff,.35),.24,.9,.12,12);cyl(t,.13,.13,.03,M(0x6b3a22,.4),.24,.985,.12,12); // cup+coffee
 cyl(t,.2,.2,.035,M(0xf4f1ea,.35),-.26,.835,-.1,16);sph(t,.11,M(0xe8b96a,.8),-.26,.9,-.1,1,.55,1); // plate+pastry
 cyl(t,.07,.1,.3,M(0x7fb3c8,.3),0,.97,-.3,10);sph(t,.13,M(0xe75480),0,1.2,-.3);sph(t,.1,M(0xffd166),.12,1.13,-.24);
 for(let i=0;i<3;i++){const a=i/3*6.28+rnd(seed+i);const cx=Math.cos(a)*1.05,cz=Math.sin(a)*1.05;
  const ch=new THREE.Group();ch.position.set(cx,0,cz);ch.rotation.y=-a+Math.PI/2;t.add(ch);
  box(ch,.52,.07,.5,MT(woodTex),0,.47,0);box(ch,.52,.62,.07,MT(woodTex),0,.82,-.24);
  for(const [lx,lz] of[[-.22,.2],[.22,.2],[-.22,-.2],[.22,-.2]])cyl(ch,.03,.03,.47,M(0x4a3423),lx,.24,lz,6);}
 return t;}
function sofa(g,x,z,color,ry=0){const s=new THREE.Group();s.position.set(x,0,z);s.rotation.y=ry;g.add(s);blobShadow(s,-.3,-.25,1.95,1.05,.44,.02);
 const fab=M(color,.98);box(s,2.5,.55,1.05,fab,0,.48,0);box(s,2.5,.85,.28,fab,0,.95,-.42);
 box(s,.34,.62,1.05,fab,-1.28,.72,0);box(s,.34,.62,1.05,fab,1.28,.72,0);
 for(const cx of[-.62,.62]){const cu=box(s,1.14,.2,.88,M(new THREE.Color(color).offsetHSL(0,0,.06).getHex(),.98),cx,.8,.05);cu.rotation.x=-.08;}
 const p1=box(s,.5,.5,.16,M(0xffd166,.95),-.85,1.0,-.18);p1.rotation.z=.25;
 const p2=box(s,.5,.5,.16,M(0xe75480,.95),.85,1.0,-.18);p2.rotation.z=-.2;
 for(const [lx,lz] of[[-1.15,.42],[1.15,.42],[-1.15,-.42],[1.15,-.42]])cyl(s,.045,.035,.22,M(0x4a3423),lx,.11,lz,8);
 return s;}
function shelf(g,x,z,ry=0,books=true){const s=new THREE.Group();s.position.set(x,0,z);s.rotation.y=ry;g.add(s);
 box(s,2.2,2.7,.12,MT(woodTex),0,1.35,-.22);
 for(const sx of[-1.05,1.05])box(s,.12,2.7,.5,MT(woodTex),sx,1.35,0);
 const cols=[0xc94f4f,0x4f79c9,0x53a05a,0xe0a83c,0x8a5fb0,0xd97b4f,0x3fa7a0];
 for(let sh=0;sh<4;sh++){box(s,2.2,.09,.5,MT(woodTex),0,.32+sh*.66,0);
  if(books){let bx=-.95;let i=0;while(bx<.88){const bw=.09+rnd(sh*40+i)*.1,bh=.42+rnd(sh*40+i*2)*.16;
   const bk=box(s,bw,bh,.34,M(cols[(sh*3+i)%7],.9),bx+bw/2,.37+sh*.66+bh/2,0);
   if(rnd(sh+i)>.86)bk.rotation.z=.14;bx+=bw+.015;i++;}}}
 return s;}
function plant(g,x,z,s=1){const p=new THREE.Group();p.position.set(x,0,z);p.scale.setScalar(s);g.add(p);
 cyl(p,.3,.22,.5,M(0xa85f3d),0,.25,0,12);
 for(let i=0;i<9;i++){const a=i/9*6.28;const leaf=cone(p,.13,.95,M(i%2?0x2e7d32:0x43a047,.95),Math.cos(a)*.22,.95,Math.sin(a)*.22);
  leaf.rotation.set(Math.sin(a)*.55,0,Math.cos(a)*.55);}
 const cards=leafCards(900+Math.round(x*10+z),false);cards.scale.setScalar(.40);cards.position.y=-.18;p.add(cards);
 return p;}
function roomShell(g,w,d,h,wall,floorMat){ // interior diorama: floor, back+side walls, skirting, beams
 plane(g,w,d,floorMat,0,0,0);
 const wm=MT(wallTex(wall,31));
 const back=plane(g,w,h,wm,0,h/2,-d/2,0);back.receiveShadow=true;
 const left=plane(g,d,h,wm,-w/2,h/2,0,0);left.rotation.y=Math.PI/2;
 const right=plane(g,d,h,wm,w/2,h/2,0,0);right.rotation.y=-Math.PI/2;
 box(g,w,.22,.08,M(0xffffff),0,.11,-d/2+.05);
 box(g,w,.1,.06,M(0xffffff,.8),0,1.28,-d/2+.04); // picture/wainscot rail
 const aoTex=ctex(64,256,(x2,w2,h2)=>{const gr=x2.createLinearGradient(0,0,0,h2);
  gr.addColorStop(0,'rgba(20,14,10,0)');gr.addColorStop(1,'rgba(20,14,10,.5)');
  x2.fillStyle=gr;x2.fillRect(0,0,w2,h2);});
 const aoMat=new THREE.MeshBasicMaterial({map:aoTex,transparent:true,depthWrite:false});
 const aoB=plane(g,w,1.7,aoMat,0,.85,-d/2+.03,0);aoB.renderOrder=1;
 const aoL=plane(g,d,1.7,aoMat,-w/2+.03,.85,0,0);aoL.rotation.y=Math.PI/2;aoL.renderOrder=1;
 const aoR=plane(g,d,1.7,aoMat,w/2-.03,.85,0,0);aoR.rotation.y=-Math.PI/2;aoR.renderOrder=1;
 const ceil=plane(g,w,d,new THREE.MeshStandardMaterial({map:wallTex('#e2d4bc',41),color:0xb9ac96,roughness:.98}),0,h,0);ceil.rotation.x=Math.PI/2;
 for(let i=-1;i<=1;i++)box(g,.24,.3,d,MT(woodTex),i*w/3.2,h-.12,0);
 return g;}
function windowUnit(g,x,y,z,w=2.2,h=2.6,ry=0,lit=true){const u=new THREE.Group();u.position.set(x,y,z);u.rotation.y=ry;g.add(u);
 const ft=facadeTex('#3a2a20',1,1,lit?1:0,77+Math.round(x*10)); // single interior-mapped room
 const pane=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshStandardMaterial({map:ft,emissive:0xffffff,emissiveMap:ft,emissiveIntensity:lit?.55:.12,roughness:.4}));
 u.add(pane);glassPane(u,w,h,0,0,.045,0,lit?.10:.18);
 box(u,w+.18,.14,.12,M(0xffffff),0,h/2+.05,.02);box(u,w+.18,.14,.12,M(0xffffff),0,-h/2-.05,.02);
 box(u,.14,h+.18,.12,M(0xffffff),-w/2-.05,0,.02);box(u,.14,h+.18,.12,M(0xffffff),w/2+.05,0,.02);
 box(u,.07,h,.1,M(0xffffff),0,0,.03);
 bloomHalo(u,0,0,.35,w*1.5,0xffd9a0,lit?.28:.07);
 if(lit){const shaft=new THREE.Mesh(new THREE.PlaneGeometry(w*.92,4.6),
  new THREE.MeshBasicMaterial({color:0xffdfae,transparent:true,opacity:.07,depthWrite:false,
   blending:THREE.AdditiveBlending,side:THREE.DoubleSide}));
  shaft.position.set(-.5,-1.7,1.9);shaft.rotation.x=.98;shaft.renderOrder=3;u.add(shaft);}
 return u;}
function hangingLamp(g,x,y,z){const l=new THREE.Group();l.position.set(x,y,z);g.add(l);
 cyl(l,.02,.02,1.1,M(0x222),0,.55,0,6);cone(l,.42,.45,M(0x2b3a4a,.45,.5),0,-.05,0);
 sph(l,.13,new THREE.MeshStandardMaterial({color:0xfff2cf,emissive:0xffd9a0,emissiveIntensity:2.4}),0,-.3,0);
 bloomHalo(l,0,-.3,0,2.6,0xffd9a0,.46);
 const pt=new THREE.PointLight(0xffd9a0,14,11,1.8);pt.position.y=-.35;l.add(pt);return l;}
function stall(g,x,z,a,b,goods,seed){const s=new THREE.Group();s.position.set(x,0,z);g.add(s);blobShadow(s,-.3,-.25,1.95,1.25,.44,.02);
 box(s,2.6,.95,1.15,MT(woodTex),0,.48,0);
 for(const px of[-1.22,1.22])cyl(s,.05,.05,2.5,M(0x6b4a34),px,1.25,.5,8);
 const aw=box(s,3.0,.09,1.9,new THREE.MeshStandardMaterial({map:awningTex(a,b),roughness:.9,side:THREE.DoubleSide,transparent:true,opacity:.97,emissive:0xffffff,emissiveIntensity:.05}),0,2.62,.08);
 aw.rotation.x=.3;
 for(let i=0;i<26;i++){const gx=-1.1+(i%9)*.27,gz=-.32+Math.floor(i/9)*.32;
  sph(s,.15,M(goods[i%goods.length],.75),gx,1.1+ (i%3)*.07,gz);}
 for(const cx of[-1.5,1.5]){box(s,.62,.45,.62,MT(woodTex),cx,.23,.35);
  for(let i=0;i<6;i++)sph(s,.14,M(goods[(i+2)%goods.length],.75),cx-.18+(i%3)*.18,.56,.22+Math.floor(i/3)*.24);}
 return s;}
function deskUnit(g,x,z,ry=0){const d=new THREE.Group();d.position.set(x,0,z);d.rotation.y=ry;g.add(d);blobShadow(d,-.3,-.25,1.5,1.15,.4,.02);
 box(d,2.0,.09,.95,M(0xf0ece2,.6),0,.78,0);
 for(const px of[-.9,.9])box(d,.09,.78,.85,M(0x9aa0a8,.5,.6),px,.39,0);
 const scr=box(d,1.05,.66,.06,M(0x1c2128,.4,.4),-.25,1.28,-.22);scr.rotation.x=-.06;
 const disp=plane(d,.95,.56,new THREE.MeshStandardMaterial({map:ctex(256,160,(x2,w,h)=>{x2.fillStyle='#123a5c';x2.fillRect(0,0,w,h);
  x2.fillStyle='#2ee6a8';x2.fillRect(14,14,90,12);x2.fillStyle='#dfeaf2';
  for(let i=0;i<7;i++)x2.fillRect(14,42+i*15,60+rnd(i)*150,7);
  x2.fillStyle='#ffd166';x2.beginPath();x2.arc(205,105,30,0,7);x2.fill();
  x2.fillStyle='#e75480';x2.beginPath();x2.moveTo(205,105);x2.arc(205,105,30,-1.4,.7);x2.fill();}),
  emissive:0xffffff,emissiveIntensity:.7,roughness:.4}),-.25,1.28,-.185,0);
 cyl(d,.05,.07,.34,M(0x333),-.25,.97,-.24,8);
 box(d,.85,.04,.32,M(0x2b2f36),-.25,.845,.14);
 cyl(d,.09,.07,.13,M(0xe75480,.5),.68,.89,.1,12);
 const ch=new THREE.Group();ch.position.set(-.25,0,.95);ch.rotation.y=Math.PI;d.add(ch);
 box(ch,.58,.09,.55,M(0x33506e,.9),0,.52,0);box(ch,.58,.75,.09,M(0x33506e,.9),0,1.0,-.26);
 cyl(ch,.04,.04,.5,M(0x555,.4,.7),0,.26,0,8);
 for(let i=0;i<5;i++){const a=i/5*6.28;sph(ch,.06,M(0x222),Math.cos(a)*.32,.06,Math.sin(a)*.32);}
 return d;}

// ---------- characters (2D art sprites grounded in 3D world — honest) ----------
const charTexCache={};
async function loadChars(){for(const c of D.allChars){
 const img=new Image();img.src=c.uri;await img.decode().catch(()=>{});
 const t=new THREE.Texture(img);t.colorSpace=THREE.SRGBColorSpace;t.needsUpdate=true;charTexCache[c.id]=t;}}
// v2 placement: every character sits/walks/stands at a defined anchor that
// matches the furniture/street geometry (footpath lane, crosswalk, chair,
// counter, desk, bench, swing). cfg.crop<1 shows only the top fraction of
// the sprite (seated/behind-counter torso) — honest 2D-in-3D approximation.
let CHAR_TINT=0xfff2e2, CHAR_SHADOW=.36, CHAR_HALO=0xfff0c8, CHAR_HALO_OP=.09;
function addChar(g,cfg){const base=charTexCache[cfg.texKey||cfg.id];if(!base)return null;
 let tex=base;const crop=cfg.crop||1;
 if(crop<1){tex=base.clone();tex.repeat.set(1,crop);tex.offset.set(0,1-crop);tex.needsUpdate=true;}
 const mat=new THREE.SpriteMaterial({map:tex,transparent:true,depthWrite:false,color:CHAR_TINT});
 const sp=new THREE.Sprite(mat);const h=cfg.h||1.75;sp.scale.set(h,h*crop,1);
 sp.center.set(.5,0);sp.position.set(cfg.x,cfg.y||0,cfg.z);sp.renderOrder=6;g.add(sp);
 const halo=glowSprite(CHAR_HALO,1,CHAR_HALO_OP);halo.scale.set(h*1.32,h*crop*1.32,1);
 halo.position.set(cfg.x,(cfg.y||0)+h*crop*.52,cfg.z-.07);halo.renderOrder=5;g.add(halo);
 // grounding: soft contact blob + person-shaped cast shadow lying on the
 // ground, stretched away from the key light (sun is up-right-front)
 const sh=new THREE.Group();sh.position.set(cfg.x,0,cfg.z);g.add(sh);
 const baseOp=cfg.shadowOp??.3;
 blobShadow(sh,0,0,h*.34,h*.24,Math.min(.62,baseOp+.3),.022);
 if(crop>=1&&(cfg.y||0)<.3){
  const L=h*1.5,dirx=-.37,dirz=-.93;
  const silGeo=new THREE.PlaneGeometry(h*.94,L);silGeo.rotateX(-Math.PI/2);
  const sil=new THREE.Mesh(silGeo,new THREE.MeshBasicMaterial({map:tex,color:0x0c1018,
   transparent:true,opacity:CHAR_SHADOW,depthWrite:false}));
  sil.rotation.y=.38;sil.position.set(dirx*(L/2-.12),.024,dirz*(L/2-.12));
  sil.renderOrder=2;sh.add(sil);}
 sh.userData.baseOp=baseOp;
 return {...cfg,sprite:sp,halo,shadow:sh,h,crop,phase:cfg.phase??rnd(cfg.x*3+cfg.z)*6.28};}
function placeChars(g,placements){return (placements||[]).map(p=>addChar(g,p)).filter(Boolean);}
const wrap=(v,lo,hi)=>lo+(((v-lo)%(hi-lo))+(hi-lo))%(hi-lo);
function animChars(chars,t){for(const c of chars){if(!c)continue;
 const m=c.move||{type:'stand'};let x=c.x,z=c.z,y=c.y||0;
 const walking=m.type==='laneZ'||m.type==='crossX'||m.type==='walkX';
 const bob=walking?Math.abs(Math.sin(t*5.6+c.phase))*.085
   :m.type==='sit'||m.type==='rest'?Math.sin(t*1.5+c.phase)*.014
   :Math.sin(t*1.9+c.phase)*.025;
 if(m.type==='laneZ'){z=wrap(c.z+(m.dir||1)*t*(m.speed||.85),m.zMin,m.zMax);}
 else if(m.type==='crossX'){x=wrap(c.x+(m.dir||1)*t*(m.speed||.8),m.xMin,m.xMax);}
 else if(m.type==='walkX'){x=c.x+Math.sin(t*(m.speed||.35)+c.phase)*(m.span||1.6);}
 else if(m.type==='swing'){const s=Math.sin(t*1.9+c.phase);z=c.z+s*.5;y=(c.y||0)+(1-Math.cos(t*1.9+c.phase))*.16;}
 c.sprite.position.set(x,y+bob,z);
 if(c.halo)c.halo.position.set(x,y+bob+c.h*(c.crop||1)*.52,z-.07);
 c.sprite.material.rotation=walking?Math.sin(t*5.6+c.phase)*.035
   :m.type==='swing'?Math.sin(t*1.9+c.phase)*.09
   :Math.sin(t*1.6+c.phase)*.018;
 c.shadow.position.x=x;c.shadow.position.z=z;
 const sf=Math.max(.35,1-bob*3.2);
 c.shadow.children.forEach(m=>{if(m.material)m.material.opacity=(m.geometry.type==='PlaneGeometry'&&m.material.map&&m.material.color.getHex()===0x0c1018?CHAR_SHADOW:Math.min(.62,(c.shadowOp??.3)+.3))*sf;});}}
// zebra crossing across a road running along z (stripes elongated in z)
function crosswalk(g,z,roadHalf=4.5){const mat=MT(ctex(128,256,(x,w,h)=>{x.fillStyle='#efe9da';x.fillRect(0,0,w,h);
 grain(x,w,h,1500,.22,31);x.fillStyle='rgba(60,60,64,.35)';
 for(let i=0;i<26;i++)x.fillRect(rnd(i*3)*w,rnd(i*5)*h,6+rnd(i)*20,3);}),.92,.02);
 for(let x=-roadHalf+.55;x<roadHalf-.3;x+=1.15)plane(g,.72,2.3,mat,x,.025,z);
 plane(g,roadHalf*2,.16,mat,0,.026,z-1.45);plane(g,roadHalf*2,.16,mat,0,.026,z+1.45);}
function bench(g,x,z,ry=0){const b=new THREE.Group();b.position.set(x,0,z);b.rotation.y=ry;g.add(b);blobShadow(b,-.25,-.2,1.35,.75,.42,.02);
 box(b,1.9,.1,.55,MT(woodTex),0,.52,0);box(b,1.9,.5,.09,MT(woodTex),0,.88,-.26);
 for(const lx of[-.8,.8])box(b,.09,.52,.5,M(0x3a3f46,.5,.6),lx,.26,0);return b;}

// ---------- scene builders ----------
function baseScene(sky,fogColor,fogNear,fogFar,sunColor=0xffe3b3,sunInt=2.6,sunPos=[14,20,10]){
 const sc=new THREE.Scene();sc.background=new THREE.Color(sky);
 const isEarth=sky===0x050914, isNight=fogColor===0x141c44, interior=!fogColor&&!isEarth;
 if(fogColor)sc.fog=new THREE.Fog(fogColor,fogNear*.8,fogFar*.88);
 if(fogColor){ // gradient sky dome: zenith -> warm horizon (fog colour)
  const dome=new THREE.Mesh(new THREE.SphereGeometry(160,24,16),new THREE.ShaderMaterial({
   side:THREE.BackSide,depthWrite:false,fog:false,
   uniforms:{top:{value:new THREE.Color(sky)},bot:{value:new THREE.Color(fogColor)},
    sunDir:{value:new THREE.Vector3(...sunPos).normalize()},
    sunCol:{value:new THREE.Color(isNight?0x8fb0ff:0xffd9a0)}},
   vertexShader:'varying vec3 vW;void main(){vW=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
   fragmentShader:`varying vec3 vW;uniform vec3 top;uniform vec3 bot;uniform vec3 sunDir;uniform vec3 sunCol;
    void main(){float h=clamp(vW.y*1.6+.12,0.,1.);vec3 c=mix(bot,top,pow(h,.75));
    float s=max(dot(normalize(vW),sunDir),0.);c+=sunCol*(pow(s,120.)*.45+pow(s,9.)*.07);
    gl_FragColor=vec4(c,1.);}`}));
  dome.position.y=4;sc.add(dome);}
 // key / fill / rim rig — hemisphere kept low so shading actually reads
 sc.add(new THREE.HemisphereLight(isNight?0x8fa8d8:0xcfe8ff,interior?0x8a6a4e:0x5d6b48,
  interior?.55:isNight?.46:.66));
 const sun=new THREE.DirectionalLight(sunColor,interior?sunInt*.75:sunInt*1.22);
 sun.position.set(...sunPos);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);
 sun.shadow.camera.left=-24;sun.shadow.camera.right=24;sun.shadow.camera.top=28;sun.shadow.camera.bottom=-10;
 sun.shadow.camera.far=80;sun.shadow.bias=-0.0002;sun.shadow.normalBias=.035;sc.add(sun);
 const rim=new THREE.DirectionalLight(isNight?0x7fa0ff:0xbfe0ff,interior?.35:.85);
 rim.position.set(-sunPos[0],12,-18);sc.add(rim); // cool back/rim separates subjects
 const bounce=new THREE.DirectionalLight(0xffe6c4,interior?.5:.34);
 bounce.position.set(-6,4,22);sc.add(bounce); // warm ground bounce from camera side
 CHAR_TINT=isNight?0xc9d6ff:interior?0xffe4c8:0xfff2e2;
 CHAR_SHADOW=isNight?.3:interior?.3:.38;
 CHAR_HALO=isNight?0x8fb0ff:interior?0xffc98a:0xfff0c8;
 CHAR_HALO_OP=isNight?.15:interior?.12:.085;
 sun.shadow.radius=5;sun.shadow.blurSamples=8; // VSM soft-shadow blur
 // atmosphere + camera-feel effects registry (animated in __setTime)
 const fx={clouds:[],pollen:null,pollenBase:null,flare:[]};sc.userData.fx=fx;
 const seedBase=Math.abs(sky%997)+Math.abs((fogColor||0)%389);
 if(fogColor){ // clouds + layered haze (scattering approximation) + subtle lens flare
  for(let i=0;i<5;i++){const cl=cloudSprite(17+rnd(seedBase+i*3)*20,isNight?.15:.46,
    isNight?0x7d94c4:0xffffff);
   cl.position.set(-42+rnd(seedBase+i*5)*84,16+rnd(seedBase+i*7)*13,-58-rnd(seedBase+i*11)*22);
   sc.add(cl);fx.clouds.push({s:cl,baseX:cl.position.x,phase:rnd(seedBase+i)*6.28,speed:.10+rnd(seedBase+i*2)*.12});}
  const hazeTex=ctex(64,256,(x,w,h)=>{const gr=x.createLinearGradient(0,0,0,h);
   gr.addColorStop(0,'rgba(255,255,255,0)');gr.addColorStop(.62,'rgba(255,255,255,.42)');
   gr.addColorStop(1,'rgba(255,255,255,.78)');x.fillStyle=gr;x.fillRect(0,0,w,h);});
  for(const [hz,hop,hy,hh] of[[-31,.15,5.8,15],[-45,.22,7.2,20]]){
   const hzMesh=new THREE.Mesh(new THREE.PlaneGeometry(118,hh),
    new THREE.MeshBasicMaterial({map:hazeTex,color:fogColor,transparent:true,opacity:hop,
     depthWrite:false,fog:false}));
   hzMesh.position.set(0,hy,hz);hzMesh.renderOrder=1;sc.add(hzMesh);}
  if(!isNight){const core=glowSprite(0xffe6b8,11,.30);core.position.set(21,19.5,-60);sc.add(core);
   fx.flare.push({s:core,base:.30});
   const streak=glowSprite(0xffd9a0,1,.20);streak.scale.set(25,1.15,1);streak.position.copy(core.position);
   sc.add(streak);fx.flare.push({s:streak,base:.20});
   for(const [fxp,fyp,fs,fo,fc] of[[15,15,5.2,.13,0xbfe0ff],[8.5,10.5,7.5,.10,0xffd9b0],
      [1.5,6,10,.075,0xc8ffd9],[-6,2.5,6,.06,0xffc9d9]]){
    const disc=flareDisc(fs,fo,fc);disc.position.set(fxp,fyp,-59);sc.add(disc);
    fx.flare.push({s:disc,base:fo});}}}
 if(!isEarth){ // pollen outdoors / dust motes indoors, drifting in the light
  const n=interior?170:240,pos=new Float32Array(n*3);
  for(let i=0;i<n;i++){pos[i*3]=(rnd(seedBase+i*2)-.5)*(interior?16:36);
   pos[i*3+1]=.35+rnd(seedBase+i*3)*(interior?6.1:8.6);
   pos[i*3+2]=interior?-7+rnd(seedBase+i*5)*13:-20+rnd(seedBase+i*5)*30;}
  const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.BufferAttribute(pos,3));
  const pts=new THREE.Points(geo,new THREE.PointsMaterial({map:softDotTex(),
   color:isNight?0xcfdcff:0xffe9bd,size:interior?.062:.088,transparent:true,
   opacity:interior?.24:isNight?.20:.34,depthWrite:false,blending:THREE.AdditiveBlending}));
  pts.renderOrder=6;sc.add(pts);fx.pollen=pts;fx.pollenBase=pos.slice();}
 return sc;}
function dust(g,n=260,area=22,h=9,color=0xffe9c0,op=.5){const pos=new Float32Array(n*3);
 for(let i=0;i<n;i++){pos[i*3]=(rnd(i*2)-.5)*area;pos[i*3+1]=rnd(i*3)*h;pos[i*3+2]=(rnd(i*4)-.5)*area*.7;}
 const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.BufferAttribute(pos,3));
 const p=new THREE.Points(geo,new THREE.PointsMaterial({map:softDotTex(),color,size:.10,transparent:true,opacity:op,depthWrite:false,blending:THREE.AdditiveBlending}));
 g.add(p);return p;}


function skyline(g,seed=1,night=false){for(let i=0;i<14;i++){const x=-26+i*4+(rnd(seed+i)-.5)*2,h=7+rnd(seed+i*2)*13;
  const ft2=facadeTex(night?'#2a3550':'#8fa8bc',8,3,night?.75:.22,seed*10+i);
  const b=box(g,3.2+rnd(seed+i*3)*1.6,h,3,new THREE.MeshStandardMaterial({map:ft2,
   color:night?0x8d99b8:0xc4d2de,roughness:.95,emissive:0xffffff,
   emissiveMap:facadeEmissive(8,3,night?.75:.22,seed*10+i),emissiveIntensity:night?.9:.2}),x,h/2,-34-rnd(seed+i*4)*8);
  b.castShadow=false;}
 for(let i=0;i<7;i++){const cl=cloudSprite(11+rnd(seed+i)*11,night?.15:.42,night?0x7d94c4:0xffffff);
  cl.position.set(-27+rnd(seed+i*2)*54,15.5+rnd(seed+i*3)*9,-42-rnd(seed+i*4)*9);g.add(cl);}}

const builders={
earth(pl){const sc=baseScene(0x050914,null);const g=new THREE.Group();sc.add(g);
 // stars
 const pos=new Float32Array(900*3);for(let i=0;i<900;i++){const a=rnd(i)*6.28,b=Math.acos(2*rnd(i*2)-1),r=70+rnd(i*3)*40;
  pos[i*3]=r*Math.sin(b)*Math.cos(a);pos[i*3+1]=r*Math.cos(b)*.7+6;pos[i*3+2]=-Math.abs(r*Math.sin(b)*Math.sin(a))-18;}
 const sg=new THREE.BufferGeometry();sg.setAttribute('position',new THREE.BufferAttribute(pos,3));
 g.add(new THREE.Points(sg,new THREE.PointsMaterial({color:0xffffff,size:.32,transparent:true,opacity:.9})));
 const _et=earthTex();
 const earth=new THREE.Mesh(new THREE.SphereGeometry(6.4,64,48),
  new THREE.MeshStandardMaterial({map:_et,bumpMap:_et,bumpScale:.06,roughness:.52,metalness:.08}));
 earth.position.y=6.2;g.add(earth);
 const clouds=new THREE.Mesh(new THREE.SphereGeometry(6.52,48,36),
  new THREE.MeshStandardMaterial({map:cloudTex(),transparent:true,opacity:.5,depthWrite:false}));
 clouds.position.y=6.2;g.add(clouds);
 const atmo=new THREE.Mesh(new THREE.SphereGeometry(6.95,48,36),
  new THREE.ShaderMaterial({transparent:true,side:THREE.BackSide,depthWrite:false,blending:THREE.AdditiveBlending,
   vertexShader:'varying vec3 vN;void main(){vN=normalize(normalMatrix*normal);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
   fragmentShader:'varying vec3 vN;void main(){float i=pow(.72-dot(vN,vec3(0,0,1.)),2.4);gl_FragColor=vec4(.35,.65,1.,1.)*i*1.9;}'}));
 atmo.position.y=6.2;g.add(atmo);
 const moon=sph(g,.85,M(0xd8dbe2,.95),-8.6,11.6,-14);grainMoon(moon);
 const sunGlow=glowSprite(0xffe9b8,17,.8);sunGlow.position.set(13,13,-16);g.add(sunGlow);
 const chars=placeChars(g,pl);
 return{sc,chars,cam:{from:[0,5.4,25],to:[2.6,6.6,20.5],look:[0,5.4,0]},
  anim(t){earth.rotation.y=2.1+t*.07;clouds.rotation.y=2.1+t*.095;}};
 function grainMoon(m){m.material=new THREE.MeshStandardMaterial({map:ctex(256,256,(x,w,h)=>{x.fillStyle='#cfd3da';x.fillRect(0,0,w,h);
  for(let i=0;i<60;i++){x.fillStyle=`rgba(120,126,138,${.25+rnd(i)*.4})`;x.beginPath();
   x.arc(rnd(i*2)*w,rnd(i*3)*h,3+rnd(i*4)*15,0,7);x.fill();}}),roughness:.95});}},
city(pl){const sc=baseScene(0x9fd0ee,0xbcd9ea,34,95);const g=new THREE.Group();sc.add(g);skyline(g,61);
 plane(g,70,60,MT(paveTex),0,-.02,-8);
 const road=plane(g,9,60,MT(roadTex),0,0,2);road.rotation.z=0;
 plane(g,2.2,60,MT(paveTex),-5.6,.015,2);plane(g,2.2,60,MT(paveTex),5.6,.015,2);
 building(g,-10.5,-7,7,17,6,'#c8b8a2',9,4,.32,201,'HOTEL');
 building(g,10.5,-8,7.5,20,6,'#9db4c6',10,4,.3,202,'OFFICES');
 building(g,-11,-17,8,23,7,'#b08968',11,5,.36,203,'MALL');
 building(g,11.5,-18,8,26,7,'#8fa3b8',12,5,.34,204,'BANK');
 building(g,-8.7,3.5,5.5,10,5,'#d9c6a5',6,3,.4,205,'CAFÉ');
 building(g,8.9,4,5.5,12,5,'#c4a484',7,3,.38,206,'BOOKS');
 for(let i=0;i<7;i++){lampPost(g,-5.1,7-i*5.2);lampPost(g,5.1,4.5-i*5.2);
  tree(g,-6.6,5-i*5.4,.95,210+i);tree(g,6.6,2-i*5.4,.9,230+i);}
 for(const cx of[-4.68,4.68])box(g,.3,.15,58,M(0x9d968a,.95),cx,.075,2);
 crosswalk(g,5.5,4.5);
 const cars=[car(g,-2.1,9,0xc94f4f,Math.PI/2),car(g,2.1,-2,0x3f6fb5,-Math.PI/2),car(g,-2.1,-13,0xe8b13c,Math.PI/2)];
 const chars=placeChars(g,pl);
 dust(g,180,26,10,0xffffff,.28);
 return{sc,chars,cam:{from:[0,3.2,21],to:[1.8,5.2,16.5],look:[0,5.4,-8]},
  anim(t){cars[0].position.z=10-((t*2.6)%30);cars[1].position.z=-14+((t*2.2)%30);cars[2].position.z=-2-((t*3)%30);}};},
town(pl){const sc=baseScene(0xaadcf2,0xc4e2ee,36,100,0xffe0ae,2.7,[16,20,12]);const g=new THREE.Group();sc.add(g);skyline(g,62);
 plane(g,80,60,MT(grassTex),0,-.03,-10);
 const road=plane(g,7,60,MT(roadTex),0,0,2);
 plane(g,1.8,60,MT(paveTex),-4.4,.015,2);plane(g,1.8,60,MT(paveTex),4.4,.015,2);
 house(g,-7.0,-2,'#f2e3c6',0xa8503c,301,.22);house(g,7.1,-3,'#dbe9f2',0x4a6a8a,302,-.22);
 house(g,-7.6,-12,'#f6d9d0',0x7a4a5e,303,.16);house(g,7.8,-13,'#e6f0d8',0x5e7a4a,304,-.16);
 house(g,-6.9,6.5,'#fdf3d8',0xb06a3c,305,.3);house(g,7.0,7,'#e8ddf2',0x5e4a7a,306,-.3);
 for(let i=0;i<9;i++){tree(g,-6.2+(rnd(i)-.5),7-i*3.4,1.05,310+i);tree(g,6.3+(rnd(i*2)-.5),5-i*3.4,1,330+i);
  if(i%2===0)lampPost(g,i%4? -4.2:4.2,6-i*4.4,3.1);}
 terrainPatch(g,13,30,-11,-5,401,.20);terrainPatch(g,13,30,11,-5,402,.20);
 // fences + hedges + flowers
 for(const fx of[-5.9,5.9])for(let i=0;i<16;i++)box(g,.09,.85,.09,M(0xffffff),fx,.43,8-i*1.25);
 for(let i=0;i<40;i++){const fx=(i%2? -5.4:5.4)+(rnd(i)-.5)*.5;
  sph(g,.34,M(i%3?0x388e3c:0x2e7d32,.95),fx,.34,8-rnd(i*2)*24,1,.75,1);
  sph(g,.09,M([0xe75480,0xffd166,0xffffff][i%3]),fx+.2,.55,8-rnd(i*3)*24);}
 for(const cx of[-3.68,3.68])box(g,.28,.14,58,M(0x9d968a,.95),cx,.07,2);
 crosswalk(g,5.0,3.5);bench(g,-5.15,-6.5,0);
 const cars=[car(g,-1.7,6,0x53a05a,Math.PI/2)];
 const chars=placeChars(g,pl);
 return{sc,chars,cam:{from:[0,3.4,20],to:[-2,4.8,15.5],look:[0,3.6,-8]},
  anim(t){cars[0].position.z=9-((t*1.9)%26);}};},
forest(pl){const sc=baseScene(0x9fd8c8,0xa8d8bc,20,70,0xfff0c0,2.5,[12,22,8]);const g=new THREE.Group();sc.add(g);
 plane(g,80,60,MT(grassTex),0,-.03,-10);
 const path=plane(g,3.4,55,MT(ctex(256,512,(x,w,h)=>{x.fillStyle='#b08a5e';x.fillRect(0,0,w,h);grain(x,w,h,4200,.18,13);
  x.fillStyle='rgba(90,64,36,.5)';for(let i=0;i<40;i++){x.beginPath();x.ellipse(rnd(i)*w,rnd(i*2)*h,12+rnd(i*3)*22,6+rnd(i*4)*10,0,0,7);x.fill();}},1,8)),0,.01,0);
 for(let i=0;i<64;i++){const side=i%2?1:-1;const x=side*(3.4+rnd(i*2)*15),z=9-rnd(i*3)*36;
  tree(g,x,z,.9+rnd(i*4)*1.15,400+i,i%3===0);}
 for(let i=0;i<70;i++){const x=(rnd(i*2)-.5)*30,z=8-rnd(i*3)*30;if(Math.abs(x)<2.2)continue;
  sph(g,.3+rnd(i)*.35,M(i%3?0x2e7d32:0x558b2f,.95),x,.3,z,1,.7,1);
  if(i%4===0)sph(g,.09,M([0xffd166,0xe75480,0xffffff][i%3]),x+.25,.55,z+.15);}
 // mushrooms, rocks, fallen log
 for(let i=0;i<12;i++){const x=(i%2?2.6:-2.6)+(rnd(i)-.5),z=6-i*2.2;
  cyl(g,.09,.12,.24,M(0xf2ead8),x,.12,z,8);cone(g,.24,.22,M(0xc94f4f),x,.34,z);}
 terrainPatch(g,17,34,-11.5,-8,501,.30);terrainPatch(g,17,34,11.5,-8,502,.30);
 for(let i=0;i<14;i++)displacedRock(g,(rnd(i*2)-.5)*26,7-rnd(i*3)*28,.75+rnd(i)*1.05,510+i);
 const log=cyl(g,.34,.38,4.6,MT(woodTex),-3.6,.36,-4,12);log.rotation.z=Math.PI/2;log.rotation.y=.5;
 const rays=dust(g,420,30,13,0xfff2c0,.44);
 const chars=placeChars(g,pl);
 return{sc,chars,cam:{from:[0,3.0,19],to:[1.6,4.4,14.5],look:[0,4.2,-10]},
  anim(t){rays.rotation.y=t*.012;rays.position.y=Math.sin(t*.5)*.25;}};},
cafe(pl){const sc=baseScene(0x2a2118,null,0,0,0xffd9a0,1.5,[8,14,12]);const g=new THREE.Group();sc.add(g);
 roomShell(g,17,15,7.5,'#e8d8c0',MT(woodTex));
 // brick accent wall (Poly Haven CC0) + big interior windows
 const bw=plane(g,9,7.5,brickMat||M(0x8a4a3a),-4,3.75,-7.42,0);
 windowUnit(g,4.6,3.9,-7.4,4.6,3.6);windowUnit(g,-8.42,3.9,-2,4.4,3.4,Math.PI/2);
 // counter with pastry case, espresso machine, menu board, shelves of cups
 box(g,6.4,1.12,1.15,MT(woodTex),-3.4,.56,-5.6);box(g,6.7,.1,1.35,M(0x3a2c22,.5),-3.4,1.17,-5.6);
 const pastryGlass=box(g,2.6,.72,.85,glassMat(0xd8f0f8,.20),-5.2,1.6,-5.55);pastryGlass.castShadow=false;pastryGlass.renderOrder=4;
 for(let i=0;i<10;i++)sph(g,.15,M([0xe8b96a,0xc94f4f,0x8a5a34,0xf2d8a8][i%4],.8),-6.25+(i%5)*.52,1.42+Math.floor(i/5)*.3,-5.55,1,.7,1);
 box(g,1.5,.95,.8,M(0xb8bcc2,.3,.8),-1.6,1.7,-5.75);cyl(g,.12,.12,.5,M(0x333,.4,.7),-1.6,2.4,-5.75,10);
 for(let i=0;i<4;i++)cyl(g,.09,.07,.12,M(0xffffff,.35),-2.05+i*.3,1.28,-5.25,10);
 const menu=plane(g,4.6,2.2,new THREE.MeshStandardMaterial({map:ctex(512,256,(x,w,h)=>{x.fillStyle='#22302a';x.fillRect(0,0,w,h);
  x.fillStyle='#ffe9b8';x.font='800 44px Inter';x.textAlign='center';x.fillText('CAFÉ MENU',w/2,58);
  x.font='600 30px Inter';x.fillStyle='#e8f2ea';x.textAlign='left';
  ['Espresso ....... 3','Cappuccino .. 4','Croissant ...... 3','Chai Latte ..... 4'].forEach((s,i)=>x.fillText(s,52,118+i*38));}),
  roughness:.8}),-3.4,4.9,-7.38,0);
 shelf(g,6.9,-6.6,0);plant(g,7.6,-1.5,1.25);plant(g,-7.7,2.5,1.1);
 tableSet(g,-4.6,-1.6,501);tableSet(g,.2,-2.8,502);tableSet(g,4.8,-1.4,503);
 tableSet(g,-2.6,2.6,504);tableSet(g,3.2,2.9,505);
 hangingLamp(g,-4.6,6.4,-1.6);hangingLamp(g,.2,6.4,-2.8);hangingLamp(g,4.8,6.4,-1.4);hangingLamp(g,-3.4,6.4,-5.4);
 const chars=placeChars(g,pl);
 return{sc,chars,cam:{from:[0,3.4,12.8],to:[1.4,4.0,10.2],look:[0,2.7,-3.5]},anim(t){}};},
restaurant(pl){const sc=baseScene(0x241a16,null,0,0,0xffd9a0,1.5,[8,14,12]);const g=new THREE.Group();sc.add(g);
 roomShell(g,17,15,7.5,'#7a3b34',MT(marbleTex));
 windowUnit(g,-5,4,-7.4,3.6,3.4);windowUnit(g,0,4,-7.4,3.6,3.4);windowUnit(g,5,4,-7.4,3.6,3.4);
 const sign=plane(g,6.4,1.5,new THREE.MeshStandardMaterial({map:signTex('RESTAURANT','#3a1420','#ffd166'),
  emissive:0xffffff,emissiveMap:signTex('RESTAURANT','#3a1420','#ffd166'),emissiveIntensity:.5}),0,6.55,-7.36,0);
 // buffet counter with dishes under heat lamps
 box(g,7.5,1.05,1.2,MT(woodTex),0,.53,-5.7);
 for(let i=0;i<6;i++){cyl(g,.42,.34,.16,M(0xd8dce2,.3,.8),-3.1+i*1.24,1.14,-5.7,16);
  sph(g,.34,M([0xe08a3c,0x7ab648,0xc94f4f,0xe8c96a,0x9a5fb0,0x53a0a0][i],.8),-3.1+i*1.24,1.26,-5.7,1,.5,1);
  cone(g,.3,.32,M(0xb8bcc2,.3,.8),-3.1+i*1.24,2.15,-5.7);
  const gl=glowSprite(0xffc98a,1.15,.4);gl.position.set(-3.1+i*1.24,1.9,-5.55);g.add(gl);}
 tableSet(g,-5,-1.8,601);tableSet(g,0,-2.6,602);tableSet(g,5,-1.8,603);
 tableSet(g,-3.2,2.4,604);tableSet(g,3.4,2.6,605);
 // red carpet + planters + wall frames
 plane(g,3.2,12,M(0x9e2434,.98),0,.02,.5);
 for(const px of[-7.4,7.4])plant(g,px,-4.5,1.3);
 for(const fx of[-8.42,8.42])for(let i=0;i<3;i++){const fr=box(g,.1,1.5,1.15,M(0xd8b25c,.4,.7),fx,4.1,-4+i*3.4);
  const art=plane(g,.95,1.3,new THREE.MeshStandardMaterial({map:ctex(128,176,(x,w,h)=>{
   x.fillStyle=['#f2d8a8','#cfe0d8','#f2c9c9'][i];x.fillRect(0,0,w,h);
   x.fillStyle=['#c94f4f','#2e7d5b','#7a3b6e'][i];x.beginPath();x.arc(w/2,h*.42,30,0,7);x.fill();
   x.fillStyle='#5a4632';x.fillRect(18,h*.72,w-36,8);x.fillRect(30,h*.82,w-60,6);})}),fx+(fx<0?.07:-.07),4.1,-4+i*3.4,0);
  art.rotation.y=fx<0?Math.PI/2:-Math.PI/2;}
 hangingLamp(g,-5,6.4,-1.8);hangingLamp(g,0,6.4,-2.6);hangingLamp(g,5,6.4,-1.8);
 const chars=placeChars(g,pl);
 return{sc,chars,cam:{from:[0,3.4,12.8],to:[-1.4,4.0,10.2],look:[0,2.7,-3.5]},anim(t){}};},
salon(pl){const sc=baseScene(0x2a2026,null,0,0,0xffe2ee,1.6,[8,14,12]);const g=new THREE.Group();sc.add(g);
 roomShell(g,17,15,7.5,'#f0e2ea',MT(marbleTex));
 const sign=plane(g,5.6,1.35,new THREE.MeshStandardMaterial({map:signTex('SALON','#40203a','#ffb8d9'),
  emissive:0xffffff,emissiveMap:signTex('SALON','#40203a','#ffb8d9'),emissiveIntensity:.55}),0,6.5,-7.36,0);
 // mirror stations with bulb frames, salon chairs, shelves of bottles
 for(let i=0;i<4;i++){const mx=-6+i*4;
  box(g,2.3,3.1,.14,M(0xd8b25c,.4,.7),mx,3.6,-7.3);
  const mir=plane(g,2.05,2.85,new THREE.MeshPhysicalMaterial({color:0xcfe8f4,roughness:.04,metalness:.88,
   clearcoat:1,clearcoatRoughness:.05,envMapIntensity:1.4,emissive:0x8fb8cc,emissiveIntensity:.28}),mx,3.6,-7.2,0);
  for(let b=0;b<7;b++){const bx=mx-1.02+b*.34;
   sph(g,.075,new THREE.MeshStandardMaterial({color:0xfff2cf,emissive:0xffd9a0,emissiveIntensity:2.4}),bx,5.28,-7.15);
   sph(g,.075,new THREE.MeshStandardMaterial({color:0xfff2cf,emissive:0xffd9a0,emissiveIntensity:2.4}),bx,1.92,-7.15);}
  const gl=glowSprite(0xffd9e8,3.4,.32);gl.position.set(mx,3.6,-6.7);g.add(gl);
  const ch=new THREE.Group();ch.position.set(mx,0,-4.2);g.add(ch);
  box(ch,.72,.16,.68,M(0x8a3b6e,.85),0,.62,0);box(ch,.72,.95,.16,M(0x8a3b6e,.85),0,1.18,-.3);
  cyl(ch,.05,.05,.55,M(0xb8bcc2,.3,.8),0,.3,0,10);cyl(ch,.42,.46,.07,M(0x8a8f96,.4,.7),0,.04,0,18);
  box(g,1.9,.09,.55,MT(woodTex),mx,1.72,-6.85);
  for(let bt=0;bt<6;bt++){cyl(g,.075,.085,.34,M([0xe75480,0x53a0d8,0xffd166,0x7ab648,0x9a5fb0,0xf2f2f2][bt],.4),
   mx-.75+bt*.3,1.94,-6.85,10);cyl(g,.035,.035,.12,M(0x222),mx-.75+bt*.3,2.17,-6.85,8);}}
 sofa(g,-4.2,2.2,0xd97ba8,.25);sofa(g,4.4,2.3,0x7a5fa8,-.25);
 plant(g,-7.6,-4,1.3);plant(g,7.6,-4,1.3);plant(g,-7.4,4.4,1);
 hangingLamp(g,-4,6.4,1.5);hangingLamp(g,4,6.4,1.5);
 const chars=placeChars(g,pl);
 return{sc,chars,cam:{from:[0,3.4,12.8],to:[1.4,4.0,10.2],look:[0,2.8,-3.5]},anim(t){}};},
clinic(pl){const sc=baseScene(0x1e2a30,null,0,0,0xe8f4ff,1.7,[8,14,12]);const g=new THREE.Group();sc.add(g);
 roomShell(g,17,15,7.5,'#dceef2',MT(marbleTex));
 const sign=plane(g,5.8,1.4,new THREE.MeshStandardMaterial({map:signTex('CLINIC  ✚','#0e4a5e','#c8f2e8'),
  emissive:0xffffff,emissiveMap:signTex('CLINIC  ✚','#0e4a5e','#c8f2e8'),emissiveIntensity:.5}),0,6.5,-7.36,0);
 windowUnit(g,-6.2,4,-7.4,3.2,3.2,0,false);windowUnit(g,6.2,4,-7.4,3.2,3.2,0,false);
 // reception desk, cross emblem, waiting chairs, exam bed, cabinets, plant
 box(g,4.6,1.15,1.1,M(0xffffff,.5),0,.58,-5.4);box(g,4.9,.1,1.3,M(0x2e8a9e,.5),0,1.2,-5.4);
 box(g,.16,.85,.1,M(0x2eb872),0,4.6,-7.32);box(g,.85,.16,.1,M(0x2eb872),0,4.6,-7.32);
 const gl=glowSprite(0x9fe8c8,2.6,.4);gl.position.set(0,4.6,-6.9);g.add(gl);
 for(let i=0;i<5;i++){const cx=-6.4+i*1.35;box(g,1.05,.12,.95,M(0x3f8ab5,.85),cx,.55,-2.2);
  box(g,1.05,.95,.12,M(0x3f8ab5,.85),cx,1.1,-2.68);
  for(const [lx,lz] of[[-.45,.4],[.45,.4],[-.45,-.4],[.45,-.4]])cyl(g,.035,.035,.55,M(0x8a8f96,.4,.7),cx+lx,.28,-2.2+lz,8);}
 // exam bed + privacy curtain + cabinet with bottles
 const bed=new THREE.Group();bed.position.set(5.6,0,-3.4);bed.rotation.y=-.35;g.add(bed);
 box(bed,3.4,.28,1.25,M(0xffffff,.7),0,.92,0);box(bed,3.4,.5,1.25,M(0x9fc6d8,.85),0,.62,0);
 box(bed,.85,.22,1.05,M(0xffffff,.9),-1.15,1.16,0);
 for(const [lx,lz] of[[-1.5,.5],[1.5,.5],[-1.5,-.5],[1.5,-.5]])cyl(bed,.045,.045,.55,M(0x8a8f96,.4,.7),lx,.28,lz,8);
 const curt=plane(g,4.4,3.4,new THREE.MeshStandardMaterial({map:ctex(256,256,(x,w,h)=>{x.fillStyle='#bfe3ea';x.fillRect(0,0,w,h);
  for(let i=0;i<12;i++){x.fillStyle=i%2?'rgba(255,255,255,.35)':'rgba(70,140,160,.25)';x.fillRect(i*22,0,11,h);}}),
  side:THREE.DoubleSide,roughness:.95,transparent:true,opacity:.94,emissive:0xbfe3ea,emissiveIntensity:.08}),3.4,2.6,-5.6,0);curt.rotation.y=.5;
 shelf(g,-7.2,-6.4,0,false);
 for(let sh=0;sh<4;sh++)for(let bt=0;bt<7;bt++)
  cyl(g,.08,.09,.36,M([0xffffff,0x9fd8c8,0xffd166,0xe8a0b8][bt%4],.4),-7.95+bt*.26,.72+sh*.66,-6.35,10);
 plant(g,-7.6,2.8,1.25);plant(g,7.6,2.6,1.15);
 hangingLamp(g,-4,6.4,.5);hangingLamp(g,4,6.4,.5);
 const chars=placeChars(g,pl);
 return{sc,chars,cam:{from:[0,3.4,12.8],to:[-1.4,4.0,10.2],look:[0,2.7,-3.5]},anim(t){}};},
office(pl){const sc=baseScene(0x8fc0e0,0xaecfe4,34,95,0xffe3b3,2.4,[14,20,10]);const g=new THREE.Group();sc.add(g);
 // glass towers behind, office floor diorama front
 building(g,-13,-20,7,22,6,'#7fa8c4',12,4,.3,901,'BUSINESS');
 building(g,13,-21,7.5,25,6,'#93b4cc',13,4,.32,902,'TECH');
 building(g,0,-22,9,30,7,'#a8c2d4',15,5,.3,903,'HQ');
 plane(g,70,50,MT(paveTex),0,-.05,-6);
 const floor=plane(g,17,13,MT(ctex(512,512,(x,w,h)=>{x.fillStyle='#c8ccd2';x.fillRect(0,0,w,h);grain(x,w,h,6000,.08,17);
  x.strokeStyle='rgba(90,96,106,.6)';x.lineWidth=3;for(let i=0;i<=4;i++){x.beginPath();x.moveTo(i*128,0);x.lineTo(i*128,h);x.stroke();
  x.beginPath();x.moveTo(0,i*128);x.lineTo(w,i*128);x.stroke();}},5,4)),0,0,1.5);
 // glass back wall with city view windows
 for(let i=0;i<4;i++){const gp=plane(g,3.4,4.6,glassMat(0xa8cfe4,.17),-6+i*4,3.6,-4.6,0);gp.renderOrder=4;
  box(g,.12,4.6,.12,M(0x3a424c,.5,.6),-6+i*4-1.7,3.6,-4.55);box(g,3.4,.12,.12,M(0x3a424c,.5,.6),-6+i*4,5.9,-4.55);}
 box(g,17,.35,.3,M(0x3a424c,.5,.6),0,6.1,-4.6);box(g,17,.35,.3,M(0x3a424c,.5,.6),0,1.0,-4.6);
 deskUnit(g,-4.2,-1.2,.12);deskUnit(g,0,-1.6,0);deskUnit(g,4.2,-1.2,-.12);
 deskUnit(g,-2.9,3.2,.2);deskUnit(g,3.1,3.4,-.2);
 plant(g,-7.8,-3.4,1.3);plant(g,7.8,-3.4,1.3);plant(g,-6.9,5.4,1.05);
 // whiteboard with chart
 const wb=plane(g,3.6,2.2,new THREE.MeshStandardMaterial({map:ctex(384,240,(x,w,h)=>{x.fillStyle='#f6f8fa';x.fillRect(0,0,w,h);
  x.strokeStyle='#33506e';x.lineWidth=5;x.beginPath();x.moveTo(40,h-40);x.lineTo(w-30,h-40);x.stroke();
  x.beginPath();x.moveTo(40,h-40);x.lineTo(40,30);x.stroke();
  x.strokeStyle='#e75480';x.lineWidth=7;x.beginPath();x.moveTo(50,h-60);
  [120,95,140,80,165,55].forEach((y,i)=>x.lineTo(80+i*52,h-y));x.stroke();
  x.fillStyle='#2eb872';[60,95,80,130,165].forEach((bh,i)=>x.fillRect(70+i*58,h-40-bh,34,bh));}),roughness:.5}),-7.9,3.4,1.5,0);
 wb.rotation.y=Math.PI/2.6;
 const chars=placeChars(g,pl);
 return{sc,chars,cam:{from:[0,3.4,15],to:[1.3,4.2,12],look:[0,2.7,-4]},anim(t){}};},
market(pl){const sc=baseScene(0xa8d4ee,0xc0dcee,34,95,0xffe0ae,2.7,[15,20,11]);const g=new THREE.Group();sc.add(g);skyline(g,63);
 plane(g,70,55,MT(paveTex),0,-.03,-8);
 building(g,-10,-9,7,13,6,'#d9b48f',7,4,.35,1001,'SHOPS');
 building(g,10,-10,7,15,6,'#c49a7a',8,4,.33,1002,'BAZAAR');
 building(g,0,-19,9,19,7,'#b8a48e',10,5,.3,1003,'MARKET');
 // shopfronts with awnings + goods windows
 for(const [sx,sign,a,b] of[[-5.7,'BAKERY','#c94f4f','#fff3e0'],[5.7,'CLOTHES','#3f6fb5','#e8f2ff']]){
  box(g,4.9,3.6,.5,brickMat||M(0x8a4a3a),sx,1.8,-5.2);
  const aw=box(g,5.2,.1,1.9,new THREE.MeshStandardMaterial({map:awningTex(a,b),roughness:.9,side:THREE.DoubleSide}),sx,3.85,-4.5);
  aw.rotation.x=.32;
  const win=plane(g,3.9,2.2,new THREE.MeshStandardMaterial({map:facadeTex('#201812',1,3,.95,1010+sx),emissive:0xffffff,
   emissiveMap:facadeTex('#201812',1,3,.95,1010+sx),emissiveIntensity:.45}),sx,1.7,-4.92,0);
  const sg=plane(g,3.3,.85,new THREE.MeshStandardMaterial({map:signTex(sign),emissive:0xffffff,
   emissiveMap:signTex(sign),emissiveIntensity:.4}),sx,4.55,-4.9,0);}
 stall(g,-4.6,.6,'#e08a3c','#fff3e0',[0xe08a3c,0xc94f4f,0x7ab648,0xffd166],1021);
 stall(g,0,-.6,'#53a05a','#f2fff0',[0x7ab648,0x2e7d32,0xe8c96a,0xc94f4f],1022);
 stall(g,4.6,.6,'#9a5fb0','#f6efff',[0xe75480,0xffd166,0x53a0d8,0xf2f2f2],1023);
 stall(g,-2.4,4.2,'#3fa7a0','#eafffa',[0xff8c42,0xffd166,0xc94f4f,0x7ab648],1024);
 stall(g,2.6,4.4,'#c94f4f','#fff0f0',[0xf2d8a8,0xe8b96a,0x8a5a34,0xffffff],1025);
 // string lights across street
 const bulbs=[];
 for(let s=0;s<3;s++){const z=3.5-s*4.5;
  for(let i=0;i<=16;i++){const x=-8+i;const y=6.4-Math.sin(i/16*Math.PI)*.9;
   const b=sph(g,.09,new THREE.MeshStandardMaterial({color:0xfff2cf,emissive:[0xffd166,0xe75480,0x53d8c8][i%3],emissiveIntensity:2}),x,y,z);
   if(i%4===0)bloomHalo(g,x,y,z,.95,[0xffd166,0xe75480,0x53d8c8][i%3],.20);
   bulbs.push(b);}}
 for(let i=0;i<6;i++){tree(g,-8.2,6-i*4.6,.95,1030+i);tree(g,8.2,4-i*4.6,.95,1040+i);}
 const chars=placeChars(g,pl);
 return{sc,chars,cam:{from:[0,3.5,16.5],to:[-1.5,4.7,13.2],look:[0,3.4,-6]},
  anim(t){bulbs.forEach((b,i)=>{b.material.emissiveIntensity=1.6+Math.sin(t*3+i)*.8;});}};},
home(pl){const sc=baseScene(0x2a211c,null,0,0,0xffd9a0,1.5,[8,14,12]);const g=new THREE.Group();sc.add(g);
 roomShell(g,17,15,7.5,'#e6d3b8',MT(woodTex));
 windowUnit(g,-5.4,4,-7.4,3.8,3.4);windowUnit(g,5.6,4,-7.4,3.8,3.4);
 // fireplace with fire glow, mantel frames, rug, sofas, coffee table, TV, kitchen hint
 box(g,3.2,2.6,.7,brickMat||M(0x8a4a3a),0,1.3,-7.0);
 box(g,1.5,1.25,.5,M(0x1c1410),0,.85,-6.75);
 const fire=sph(g,.42,new THREE.MeshStandardMaterial({color:0xffa53c,emissive:0xff7a1e,emissiveIntensity:2.6}),0,.62,-6.6,1.15,.85,.6);
 const fglow=bloomHalo(g,0,.9,-6.2,3.4,0xffa53c,.58);
 box(g,3.6,.16,.95,MT(woodTex),0,2.68,-7.0);
 for(const fx of[-1.1,0,1.1]){box(g,.62,.78,.08,M(0xd8b25c,.4,.7),fx,3.2,-7.25);
  plane(g,.48,.64,M([0x9fd0ee,0xf2c9c9,0xcfe0c8][fx+1],.8),fx,3.2,-7.2,0);}
 const rug=plane(g,7.5,5,new THREE.MeshStandardMaterial({map:ctex(384,256,(x,w,h)=>{x.fillStyle='#9e3b4e';x.fillRect(0,0,w,h);
  x.strokeStyle='#ffd166';x.lineWidth=8;x.strokeRect(18,18,w-36,h-36);x.lineWidth=3;x.strokeRect(44,44,w-88,h-88);
  x.fillStyle='#ffd166';for(let i=0;i<8;i++){x.save();x.translate(70+i*36,h/2);x.rotate(.78);x.fillRect(-11,-11,22,22);x.restore();}}),
  roughness:.98}),0,.03,-1.2);
 sofa(g,0,-.4,0x4a7a8a,Math.PI);sofa(g,-4.9,-2.6,0xc96a4a,Math.PI/2.4);sofa(g,4.9,-2.6,0x7a9a5a,-Math.PI/2.4);
 box(g,2.2,.12,1.1,MT(woodTex),0,.52,-2.9);
 cyl(g,.3,.24,.34,M(0xffffff,.4),-.5,.75,-2.9,14);sph(g,.16,M(0xe75480),-.5,1.02,-2.9);
 box(g,.7,.09,.5,M(0x33506e,.8),.55,.63,-2.85);
 // kitchen counter right, bookshelf left, floor lamp, cat basket
 box(g,4.4,1.05,1.1,M(0xe8e2d4,.6),6.2,.53,2.8);box(g,4.6,.09,1.25,MT(marbleTex),6.2,1.1,2.8);
 for(let i=0;i<4;i++)cyl(g,.16,.16,.04,M(0x333),5.4+(i%2)*.55,1.17,2.55+Math.floor(i/2)*.55,14);
 cyl(g,.24,.2,.3,M(0xb8bcc2,.3,.8),7.3,1.3,2.8,14);
 shelf(g,-7.3,1.8,Math.PI/2);
 cyl(g,.05,.07,1.9,M(0x6b4a34),-6.6,.95,-4.6,8);cone(g,.52,.6,M(0xffe2ae,.9),-6.6,2.1,-4.6);
 bloomHalo(g,-6.6,1.95,-4.6,3,0xffd9a0,.44);
 cyl(g,.62,.5,.34,M(0xc96a4a,.95),3.4,.17,1.8,16);sph(g,.34,M(0xf2f2f2,.95),3.4,.42,1.8,1,.62,1);
 sph(g,.2,M(0xf2f2f2,.95),3.72,.55,1.72);cone(g,.09,.18,M(0xf2f2f2),3.62,.76,1.66);cone(g,.09,.18,M(0xf2f2f2),3.84,.76,1.78);
 plant(g,-7.6,-5.8,1.3);plant(g,7.6,-5.8,1.2);
 hangingLamp(g,0,6.4,-1.5);
 const chars=placeChars(g,pl);
 return{sc,chars,cam:{from:[0,3.6,15.5],to:[1.7,4.3,12],look:[0,3.0,-4]},
  anim(t){fire.scale.set(1.15+Math.sin(t*9)*.12,.85+Math.sin(t*11)*.16,.6);
   fglow.material.opacity=.55+Math.sin(t*8)*.14;}};},
nature(pl){const sc=baseScene(0xa5d8f0,0xc2e0ee,38,110,0xffe8b8,2.8,[16,22,12]);const g=new THREE.Group();sc.add(g);skyline(g,65);
 plane(g,90,65,MT(grassTex),0,-.03,-12);
 // mountains with snow caps, lake, beach sand, park path, benches, farm rows
 for(const [mx,mz,mh,mr] of[[-17,-30,15,11],[-6,-34,19,13],[6,-33,16,12],[17,-29,13,10]]){
  const geo=new THREE.ConeGeometry(mr,mh,42,9,true);const posA=geo.attributes.position;
  const cols=[];const cSnow=new THREE.Color(0xf4f8fc),cRock=new THREE.Color(0x66758a),
   cRock2=new THREE.Color(0x8a97a8),cGrass=new THREE.Color(0x4d7a4a);
  for(let vi=0;vi<posA.count;vi++){let vx=posA.getX(vi),vy=posA.getY(vi),vz=posA.getZ(vi);
   const hf=(vy+mh/2)/mh,ang=Math.atan2(vz,vx);
   const n=Math.sin(ang*5+mx)*.5+Math.sin(ang*11+vy*.7)*.32+Math.sin(ang*23-vy*1.7)*.18;
   const rad=1+n*.16*(1-hf*.55);vx*=rad;vz*=rad;
   posA.setXYZ(vi,vx,vy,vz);
   let c=hf>.72?cSnow.clone().lerp(cRock2,Math.max(0,(.82-hf))*4)
        :hf>.34?cRock.clone().lerp(cRock2,.5+n*.5)
        :cGrass.clone().lerp(cRock,(hf-.12)*2.2);
   c.offsetHSL(0,0,n*.03);cols.push(c.r,c.g,c.b);}
  geo.setAttribute('color',new THREE.Float32BufferAttribute(cols,3));geo.computeVertexNormals();
  const mtn=new THREE.Mesh(geo,new THREE.MeshStandardMaterial({vertexColors:true,roughness:.97,flatShading:true}));
  mtn.position.set(mx,mh/2-1,mz);mtn.castShadow=true;mtn.receiveShadow=true;g.add(mtn);}
 const lake=plane(g,17,9,new THREE.MeshPhysicalMaterial({color:0x2e8fc4,roughness:.10,metalness:.08,ior:1.33,envMapIntensity:1.2,
  transparent:true,opacity:.94,clearcoat:.7,clearcoatRoughness:.12}),-7.5,.02,-13);
 blobShadow(g,-7.5,-12.6,9.6,5.2,.3,.012);
 plane(g,19,3.2,MT(ctex(256,128,(x,w,h)=>{x.fillStyle='#ecd9a8';x.fillRect(0,0,w,h);grain(x,w,h,2600,.14,23);},6,1)),-7.5,.015,-7.6);
 for(let i=0;i<7;i++){const bx=-13+i*1.9;const boat=new THREE.Group();boat.position.set(bx,.12,-12.5-(i%3)*1.6);
  boat.rotation.y=rnd(i)*.8-.4;g.add(boat);
  box(boat,1.5,.34,.62,M([0xc94f4f,0x3f6fb5,0xe8b13c][i%3],.7),0,.17,0);
  cyl(boat,.035,.035,1.5,M(0x6b4a34),0,1.0,0,8);
  const sail=plane(boat,.95,1.25,new THREE.MeshStandardMaterial({color:0xffffff,side:THREE.DoubleSide,roughness:.9}),.5,1.05,0,0);
  sail.geometry=new THREE.BufferGeometry();sail.geometry.setAttribute('position',
   new THREE.Float32BufferAttribute([0,.62,0,0,-.62,0,.95,-.62,0],3));sail.geometry.computeVertexNormals();}
 // farm rows right
 for(let r=0;r<7;r++){box(g,11,.22,.85,M(0x7a5636,.98),9.5,.11,-6-r*1.55);
  for(let i=0;i<12;i++)sph(g,.3,M(i%3?0x7ab648:0xe8c96a,.95),4.8+i*.88,.48,-6-r*1.55,1,.8,1);}
 house(g,13.5,-19,'#f6e8d0',0xa8503c,1201,-.3);
 for(let i=0;i<26;i++){const x=(rnd(i*2)-.5)*34,z=7-rnd(i*3)*24;
  if(Math.abs(x)<3.4||(x<-1&&z<-6&&z>-18))continue;tree(g,x,z,.95+rnd(i)*.7,1210+i,i%4===0);}
 terrainPatch(g,17,19,-14.5,2.5,601,.26);terrainPatch(g,16,15,14.5,4.5,602,.24);
 for(let i=0;i<8;i++)displacedRock(g,-15.5+rnd(i*3)*17,-6.4-rnd(i*5)*1.6,.55+rnd(i)*.8,610+i);
 const path=plane(g,3.2,40,MT(paveTex),0,.015,-4);
 for(const [bx,bz] of[[-2.8,2],[2.8,-1],[-2.8,-5]]){box(g,1.9,.1,.55,MT(woodTex),bx,.52,bz);
  box(g,1.9,.5,.09,MT(woodTex),bx,.85,bz-.26);
  for(const lx of[-.8,.8])box(g,.09,.52,.5,M(0x3a3f46,.5,.6),bx+lx,.26,bz);}
 lampPost(g,-2.6,5);lampPost(g,2.6,1);lampPost(g,-2.6,-4);
 const chars=placeChars(g,pl);
 return{sc,chars,cam:{from:[0,3.5,17.5],to:[1.7,4.9,13.8],look:[0,3.8,-10]},
  anim(t){lake.material.roughness=.1+Math.sin(t*1.4)*.05;}};},
school(pl){const sc=baseScene(0xaad4ee,0xc2dcee,36,100,0xffe3b3,2.6,[15,20,11]);const g=new THREE.Group();sc.add(g);skyline(g,64);
 plane(g,75,55,MT(grassTex),0,-.03,-10);
 plane(g,26,16,MT(paveTex),0,.0,-2);
 building(g,-8.5,-13,11,11,6,'#e0c8a8',5,6,.3,1301,'SCHOOL');
 building(g,8.5,-13,11,12,6,'#c8d4de',6,6,.3,1302,'LIBRARY');
 // clock tower centre
 box(g,3.2,15,3.2,brickMat||M(0x9a5a44),0,7.5,-15);
 cone(g,2.7,3.4,M(0x33506e,.85),0,16.7,-15);
 const clock=cyl(g,1.15,1.15,.18,M(0xffffff,.5),0,12.6,-13.32,28);clock.rotation.x=Math.PI/2;
 const rim=new THREE.Mesh(new THREE.TorusGeometry(1.15,.09,10,32),M(0xd8b25c,.4,.7));
 rim.position.set(0,12.6,-13.28);g.add(rim);
 const hourH=box(g,.09,.68,.05,M(0x222),0,12.85,-13.2);const minH=box(g,.07,.95,.05,M(0x222),.3,12.6,-13.2);
 minH.rotation.z=-1.1;hourH.rotation.z=.5;
 // flag pole + waving flag, playground, benches, trees, gym court lines
 cyl(g,.06,.08,8.5,M(0xb8bcc2,.35,.8),0,4.25,-6,10);
 const flag=plane(g,2.4,1.45,new THREE.MeshStandardMaterial({map:ctex(256,160,(x,w,h)=>{
  x.fillStyle='#2e9e6b';x.fillRect(0,0,w,h/3);x.fillStyle='#ffffff';x.fillRect(0,h/3,w,h/3);
  x.fillStyle='#e08a3c';x.fillRect(0,2*h/3,w,h/3);
  x.fillStyle='#33506e';x.beginPath();x.arc(w/2,h/2,26,0,7);x.fill();}),
  side:THREE.DoubleSide,roughness:.9}),1.28,7.6,-6,0);
 for(const [px,pz] of[[-5.8,1],[5.8,1]]){ // swing frames
  for(const dx of[-1.3,1.3]){const leg=cyl(g,.05,.05,3.1,M(0xc94f4f,.5,.5),px+dx,1.5,pz,8);leg.rotation.z=dx>0?.28:-.28;}
  const bar=cyl(g,.05,.05,3.1,M(0xc94f4f,.5,.5),px,3.05,pz,8);bar.rotation.z=Math.PI/2;
  for(const sx of[-.7,.7]){cyl(g,.02,.02,1.7,M(0x888,.4,.7),px+sx,2.2,pz,6);
   box(g,.72,.07,.34,MT(woodTex),px+sx,1.32,pz);}}
 const court=plane(g,11,7,new THREE.MeshStandardMaterial({map:ctex(512,320,(x,w,h)=>{
  x.fillStyle='#3f7a5e';x.fillRect(0,0,w,h);grain(x,w,h,4000,.1,27);
  x.strokeStyle='#ffffff';x.lineWidth=7;x.strokeRect(22,22,w-44,h-44);
  x.beginPath();x.moveTo(w/2,22);x.lineTo(w/2,h-22);x.stroke();
  x.beginPath();x.arc(w/2,h/2,58,0,7);x.stroke();}),roughness:.95}),0,.02,4.6);
 for(let i=0;i<10;i++){tree(g,-13+(i%2)*26,6-Math.floor(i/2)*4.6,1.05,1320+i);}
 bench(g,-3.4,6.2,0);bench(g,3.4,6.2,0);
 lampPost(g,-4.5,6.5);lampPost(g,4.5,6.5);
 const chars=placeChars(g,pl);
 return{sc,chars,cam:{from:[0,3.7,19],to:[-1.6,5.2,15],look:[0,4.4,-9]},
  anim(t){flag.rotation.y=Math.sin(t*2.6)*.28;flag.scale.x=1+Math.sin(t*3.4)*.05;}};},
finale(pl){const sc=baseScene(0x0a1030,0x141c44,30,95,0xbfd4ff,1.15,[12,18,10]);const g=new THREE.Group();sc.add(g);skyline(g,66,true);
 plane(g,75,55,MT(paveTex),0,-.03,-8);
 const road=plane(g,9,55,MT(roadTex),0,0,2);
 building(g,-10.5,-7,7,18,6,'#5a6a86',10,4,.78,1401,'OPENANIMATE');
 building(g,10.5,-8,7.5,21,6,'#6a5a86',11,4,.8,1402,'100,000');
 building(g,-11,-17,8,24,7,'#4a5e7e',12,5,.82,1403,'WORLD');
 building(g,11.5,-18,8,27,7,'#5e4e78',13,5,.8,1404,'STARS');
 building(g,0,-26,10,32,7,'#46587a',16,5,.85,1405,'');
 for(let i=0;i<7;i++){lampPost(g,-5.1,7-i*5.2,3.4,0xffd166);lampPost(g,5.1,4.5-i*5.2,3.4,0xffd166);
  tree(g,-6.6,5-i*5.4,.95,1410+i);tree(g,6.6,2-i*5.4,.9,1430+i);}
 // string lights + moon + fireworks
 const bulbs=[];for(let s=0;s<4;s++){const z=6-s*5;
  for(let i=0;i<=18;i++){const x=-9+i;const y=7-Math.sin(i/18*Math.PI)*1.1;
   bulbs.push(sph(g,.1,new THREE.MeshStandardMaterial({color:0xfff2cf,
    emissive:[0xffd166,0xe75480,0x53d8c8,0x9a7bff][i%4],emissiveIntensity:2.2}),x,y,z));
   if(i%4===0)bloomHalo(g,x,y,z,1.15,[0xffd166,0xe75480,0x53d8c8,0x9a7bff][i%4],.24);}}
 sph(g,1.5,M(0xf2ead0,.9),-13,17,-30);
 const mg=glowSprite(0xffeec0,9,.55);mg.position.set(-13,17,-29);g.add(mg);
 const fw=[];for(let b=0;b<5;b++){const n=170,pos=new Float32Array(n*3),vel=[];
  for(let i=0;i<n;i++){const a=rnd(b*200+i)*6.28,e=Math.acos(2*rnd(b*200+i*2)-1),sp=2.6+rnd(i)*2.2;
   vel.push([sp*Math.sin(e)*Math.cos(a),sp*Math.cos(e),sp*Math.sin(e)*Math.sin(a)*.4]);}
  const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.BufferAttribute(pos,3));
  const pts=new THREE.Points(geo,new THREE.PointsMaterial({color:[0xffd166,0xe75480,0x53d8c8,0x9a7bff,0xff8c42][b],
   size:.24,transparent:true,opacity:.95,depthWrite:false,blending:THREE.AdditiveBlending}));
  pts.position.set(-10+b*5,14.5+(b%2)*2.6,-21);g.add(pts);fw.push({pts,vel,off:b*.73});}
 for(const cx of[-4.68,4.68])box(g,.3,.15,55,M(0x8d887e,.95),cx,.075,2);
 crosswalk(g,6.0,4.5);
 const cars=[car(g,-2.1,8,0xe8e8ee,Math.PI/2),car(g,2.1,-4,0xffd166,-Math.PI/2)];
 const chars=placeChars(g,pl);
 return{sc,chars,cam:{from:[0,3.2,17.5],to:[0,5.0,13.6],look:[0,3.8,-8]},
  anim(t){cars[0].position.z=10-((t*2.4)%28);cars[1].position.z=-12+((t*2)%28);
   bulbs.forEach((b,i)=>{b.material.emissiveIntensity=1.8+Math.sin(t*3.4+i)*.9;});
   for(const f of fw){const lt=((t+f.off)%2.6)/2.6;const pos=f.pts.geometry.attributes.position;
    for(let i=0;i<f.vel.length;i++){const v=f.vel[i];
     pos.setXYZ(i,v[0]*lt*2.2,v[1]*lt*2.2-lt*lt*2.4,v[2]*lt*2.2);}
    pos.needsUpdate=true;f.pts.material.opacity=lt<.75 ? .95:Math.max(0,.95-(lt-.75)*3.8);}}};},
};

// ---------- runtime ----------
let built=[];
window.__ready=(async()=>{await loadBrick();await loadChars();
 built=D.scenes.map((s,i)=>{const b=builders[s.kind](s.placements);return b;});
 window.__setTime(0);return true;})();
const headEl=document.getElementById('head'),capEl=document.getElementById('cap'),
 kickerEl=document.getElementById('kicker'),titleEl=document.getElementById('title'),
 subEl=document.getElementById('sub'),barEl=document.getElementById('bar');
let cur=-1;
window.__setTime=(t)=>{
 let i=D.scenes.findIndex(s=>t>=s.start&&t<s.start+s.dur);if(i<0)i=D.scenes.length-1;
 const s=D.scenes[i],lt=t-s.start,p=Math.min(1,lt/s.dur);
 if(i!==cur){cur=i;kickerEl.textContent='OPENANIMATE WORLD 3D V3 · '+(i+1)+'/'+D.scenes.length;
  titleEl.textContent=s.headline;subEl.textContent=s.sub;subEl.lang=s.lang;
  capEl.textContent=s.narration;capEl.lang=s.lang;}
 const ease=p*p*(3-2*p);
 const b=built[i];if(!b)return;
 const from=b.cam.from,to=b.cam.to;
 camera.position.set(from[0]+(to[0]-from[0])*ease+Math.sin(lt*.45)*.13,
  from[1]+(to[1]-from[1])*ease+Math.sin(lt*.34)*.06,from[2]+(to[2]-from[2])*ease);
 camera.lookAt(...b.cam.look);
 animChars(b.chars,lt);if(b.anim)b.anim(lt);
 const fx=b.sc.userData.fx;
 if(fx){for(const c of fx.clouds)c.s.position.x=c.baseX+Math.sin(lt*.05+c.phase)*1.4+lt*c.speed;
  for(const f of fx.flare)f.s.material.opacity=f.base*(.88+.12*Math.sin(lt*1.7));
  if(fx.pollen){const pa=fx.pollen.geometry.attributes.position,base=fx.pollenBase;
   for(let i=0;i<pa.count;i++){pa.setXYZ(i,
    base[i*3]+Math.sin(lt*.34+i*1.31)*.28,
    base[i*3+1]+Math.sin(lt*.47+i*1.73)*.20,
    base[i*3+2]+Math.cos(lt*.27+i*.91)*.22);}
   pa.needsUpdate=true;}}
 // film grain: animated overlay (position jumps like real grain, subtle opacity)
 const grainEl=document.getElementById('grain');
 grainEl.style.opacity=.055+((Math.floor(t*24)%3)*.012);
 grainEl.style.backgroundPosition=`${(Math.floor(t*24)%7)*37}px ${(Math.floor(t*24)%5)*53}px`;
 const hin=Math.min(1,lt/.55),he=1-Math.pow(1-hin,3);
 headEl.style.opacity=he;headEl.style.transform=`translateY(${(1-he)*-44}px)`;
 capEl.style.opacity=Math.min(1,Math.max(0,(lt-.25)/.4));
 barEl.style.width=(1080*t/D.total)+'px';
 // crossfade-ish dip at scene edges
 const dip=Math.min(1,Math.min(lt,s.dur-lt)/.28);
 document.getElementById('fade').style.opacity=String(1-Math.max(0,Math.min(1,dip)));
 renderer.render(b.sc,camera);
};
