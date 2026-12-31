import {THREE,toon,add,group,sphere,cap,rbox,torus,lathe,extrude,star,warp,canvasTex,inkText,glass} from './kit.js';
const A=.98,B=.9,C=.9; // rayons de la tête
const surf=(x,y)=>C*Math.sqrt(Math.max(0,1-(x/A)**2-(y/B)**2));
function decal(w,h,cy,tex){const g=new THREE.PlaneGeometry(w,h,28,28);warp(g,v=>{v.y+=cy;v.z=surf(v.x,v.y)+.015});return new THREE.Mesh(g,new THREE.MeshBasicMaterial({map:tex,transparent:true,toneMapped:false}))}
const mouthTex=(mood,blush)=>canvasTex(512,384,g=>{
  g.fillStyle=blush;g.globalAlpha=.55;for(const x of[70,442]){g.beginPath();g.ellipse(x,120,56,40,0,0,7);g.fill()}g.globalAlpha=1;
  g.lineWidth=15;g.strokeStyle='#2a1538';g.lineCap=g.lineJoin='round';
  if(mood==='sad'){g.beginPath();g.arc(256,300,78,Math.PI*1.2,Math.PI*1.8);g.stroke();return}
  const w=mood==='open'?112:96,d=mood==='open'?170:112;
  const M=new Path2D();M.moveTo(256-w,168);M.quadraticCurveTo(256,206,256+w,168);M.bezierCurveTo(256+w,168+d,256-w,168+d,256-w,168);M.closePath();g.fillStyle='#6d1230';g.fill(M);
  g.save();g.clip(M);g.fillStyle='#ff6f86';g.beginPath();g.ellipse(256,168+d*.86,w*.62,d*.36,0,0,7);g.fill();g.fillStyle='#fff';g.fillRect(256-w,150,w*2,49);g.restore();g.stroke(M)});
function limb(parent,p,s,col,glove,leg){
  const a=group(parent,p);
  if(leg){add(a,cap(.15,.34),toon(col),[0,-.26,0]);const shoe=add(a,sphere,toon(glove,{shiny:.6}),[0,-.56,.13],{s:[.25,.18,.4]});return{a,shoe}}
  add(a,cap(.15,.38),toon(col),[0,-.24,0]);const e=group(a,[0,-.5,0]);add(e,cap(.14,.3),toon(col),[0,-.18,0]);
  add(e,torus(.16,.06),toon(0xffffff),[0,-.36,0],{r:[Math.PI/2,0,0]});
  const h=group(e,[0,-.55,0]);add(h,sphere,toon(glove),[0,0,0],{s:[.21,.23,.18]});add(h,cap(.07,.1),toon(glove),[-s*.17,.06,.06],{r:[0,0,s*.7]});
  for(const k of[-.09,.02,.12])add(h,cap(.065,.1),toon(glove),[k,-.2,.02]);return{a,e,h}}
export function makeHero(o){
  const root=new THREE.Group(),b=group(root),t=toon(o.suit);
  const legs=[-1,1].map(s=>limb(b,[s*.3,.72,0],s,o.pants,o.shoes,true));
  add(b,lathe(o.torso||[[0,.5],[.42,.5],[.72,.78],[.7,1.15],[.5,1.6],[.34,1.85],[0,1.92]]),t);
  const arms=[-1,1].map(s=>limb(b,[s*(o.sh||.52),1.62,0],s,o.sleeve||o.suit,o.glove||0xffffff));
  const head=group(b,[0,1.86,0]),k=group(head,[0,.87,0]);
  const skin=toon(o.skin);add(k,sphere,skin,[0,0,0],{s:[A,B,C],recv:false});
  for(const s of[-1,1])add(k,sphere,skin,[s*.97,-.05,-.05],{s:[.17,.24,.13]});
  const face=group(k),eyes=[],pups=[],brows=[];
  for(const s of[-1,1]){const e=group(face,[s*.31,.2,surf(.31,.2)-.03]);e.rotation.y=s*.24;
    add(e,sphere,toon(0xffffff),[0,0,0],{s:[.245,.315,.13],cast:false,recv:false});
    const p=group(e,[-s*.04,0,.1]);add(p,sphere,new THREE.MeshBasicMaterial({color:o.eye||0x3a1f12}),[0,0,0],{s:[.135,.185,.06],line:false,cast:false});
    add(p,sphere,new THREE.MeshBasicMaterial({color:0x120812}),[0,-.01,.025],{s:[.08,.115,.05],line:false,cast:false});
    add(p,sphere,new THREE.MeshBasicMaterial({color:0xffffff}),[-.045,.075,.062],{s:[.045,.055,.02],line:false,cast:false});
    eyes.push(e);pups.push(p);
    const w=add(face,cap(.055,.24),toon(o.hair),[s*.33,.6,surf(.33,.6)+.05],{r:[0,s*.3,Math.PI/2-s*.12],cast:false});w.s=s;brows.push(w)}
  add(face,sphere,toon(o.nose||o.skin,{shiny:.9}),[0,-.05,surf(0,-.05)+.07],{s:[.17,.145,.16]});
  const moods=Object.fromEntries(['smile','open','sad'].map(m=>[m,mouthTex(m,o.blush||'#ff6f6f')]));
  const mouth=decal(1.36,1.0,-.3,moods.smile);face.add(mouth);
  const h={...o,root,b,legs,arms,head,k,face,eyes,pups,brows,mouth,moods,anim:'idle',ph:Math.random()*6,blink:1+Math.random()*3,look:[0,0],frozen:0};
  o.dress(h,k,b,arms);
  h.mood=m=>{if(h.m!==m){h.m=m;mouth.material.map=moods[m]}};
  h.photo=cv=>{if(h.ph3)k.remove(h.ph3);const tx=new THREE.CanvasTexture(cv);tx.colorSpace=THREE.SRGBColorSpace;h.ph3=decal(1.5,1.52,-.02,tx);k.add(h.ph3);face.visible=false;if(h.glasses)h.glasses.position.z=.02};
  return h}

const W=0xffffff,GOLD=0xffc42e;
export const CAST=[
{name:'Pistache',col:'#35b558',suit:0x46c768,pants:0x33406b,shoes:0x8a3b1f,skin:0xffc79c,nose:0xff8f7a,hair:0x6b3418,eye:0x2e7d4f,
 torso:[[0,.42],[.5,.42],[.92,.76],[.9,1.18],[.6,1.62],[.36,1.86],[0,1.93]],sh:.62,
 dress(h,k,b,arms){
  const ap=new THREE.SplineCurve(h.torso.map(p=>new THREE.Vector2(...p))).getPoints(60).filter(p=>p.y>.5&&p.y<1.5).map(p=>new THREE.Vector2(p.x+.045,p.y));
  add(b,new THREE.LatheGeometry(ap,30,-.72,1.44),toon(W,{side:THREE.DoubleSide}),[0,0,0]);add(b,new THREE.LatheGeometry(ap.filter(p=>p.y<1).map(p=>new THREE.Vector2(p.x+.04,p.y)),20,-.34,.68),toon(0xffe08a,{side:THREE.DoubleSide}),[0,.02,0]);
  add(b,torus(.4,.12),toon(0xff4d4d),[0,1.84,0],{r:[Math.PI/2,0,0]});add(b,sphere,toon(0xff4d4d),[0,1.72,.46],{s:.13});
  for(const s of[-1,1])add(b,sphere,toon(0xff4d4d),[s*.17,1.58,.52],{s:[.11,.17,.06],r:[0,0,s*.6]});
  const hat=group(k,[0,.62,-.04]);hat.rotation.set(-.1,0,.1);add(hat,lathe([[0,0],[.74,0],[.77,.1],[.72,.5],[.7,.62],[0,.64]]),toon(W));
  add(hat,sphere,toon(W),[0,.92,0],{s:[.8,.5,.8]});for(let i=0;i<6;i++){const a=i/6*6.28;add(hat,sphere,toon(W),[Math.cos(a)*.58,.92+Math.sin(i*2)*.07,Math.sin(a)*.58],{s:.44})}
  for(const s of[-1,1]){const c=new THREE.CatmullRomCurve3([[0,0,0],[.22,-.09,.02],[.48,-.05,-.1],[.62,.14,-.24],[.52,.25,-.22]].map(p=>new THREE.Vector3(p[0]*s,p[1],p[2])));
   const g=new THREE.TubeGeometry(c,30,.12,12);const q=c.getPoints(30);warp(g,v=>{let bi=0,bd=9;q.forEach((p,i)=>{const d=p.distanceToSquared(v);if(d<bd){bd=d;bi=i}});v.sub(q[bi]).multiplyScalar(1.15-.85*bi/30).add(q[bi])});add(k,g,toon(0x6b3418),[0,-.22,.96])}
  const l=group(arms[1].h,[.02,-.02,.12]);l.rotation.x=1.5;add(l,cap(.055,.9),toon(0xc9813f),[0,.45,0]);add(l,sphere,toon(0xc9813f),[0,1.05,0],{s:[.2,.27,.1]})}},
{name:'Mamie Zinzin',col:'#8a4bf0',suit:0x8a4bf0,pants:0xff8fc4,shoes:0xff4f9a,skin:0xffd9c4,nose:0xff9fb0,hair:0xe9e4f5,eye:0x7b3fe4,blush:'#ff5fa0',
 torso:[[0,.3],[.86,.28],[.95,.4],[.72,.85],[.5,1.35],[.42,1.65],[.32,1.86],[0,1.92]],sh:.46,
 dress(h,k,b,arms){
  add(b,torus(.63,.075),toon(GOLD),[0,.98,0],{r:[Math.PI/2,0,0]});add(b,extrude(star(.19),.04,.03),toon(GOLD),[0,.98,.7]);
  const hr=toon(0xe9e4f5);for(const s of[-1,1])[[.86,.12,-.1,.33],[.93,-.26,-.15,.3],[.8,-.55,-.2,.24]].forEach(p=>add(k,sphere,hr,[s*p[0],p[1],p[2]],{s:p[3]}));
  add(k,sphere,hr,[0,.0,-.5],{s:[.9,.86,.62]});for(const x of[-.42,-.05,.34])add(k,sphere,hr,[x,.62,.55],{s:[.27,.18,.2]});
  const hat=group(k,[0,.62,-.05]);hat.rotation.set(-.12,0,-.1);const hm=toon(0x5b28c9);
  add(hat,warp(lathe([[0,-.05],[1.25,-.07],[1.38,0],[1.25,.07],[.6,.12],[0,.12]]),v=>{v.y+=Math.sin(Math.atan2(v.z,v.x)*3)*.09*Math.hypot(v.x,v.z)}),hm);
  add(hat,warp(lathe([[0,0],[.76,.02],[.66,.35],[.5,.8],[.32,1.3],[.16,1.75],[0,1.95]],60),v=>{v.x+=.2*v.y*v.y-.05*v.y**3*.2;v.y-=.06*v.y*v.y}),hm);
  add(hat,torus(.71,.09),toon(0xff4f9a),[.01,.2,0],{r:[Math.PI/2,0,0]});add(hat,rbox(.34,.3,.1,.06),toon(GOLD),[.02,.2,.76]);add(hat,extrude(star(.26),.06,.04),toon(GOLD,{shiny:.8}),[.72,1.68,.1]);
  h.glasses=group(k,[0,.19,0]);for(const s of[-1,1])add(h.glasses,torus(.34,.05),toon(0xff4f9a,{shiny:.7}),[s*.36,0,surf(.36,.1)+.13],{r:[0,s*.2,0]});add(h.glasses,cap(.04,.08),toon(0xff4f9a),[0,.03,surf(0,.1)+.13],{r:[0,0,Math.PI/2]});
  const w=group(arms[0].h,[0,0,.12]);w.rotation.x=1.5;add(w,cap(.045,.95),toon(0x3b1d73),[0,.45,0]);add(w,extrude(star(.27),.08,.04),toon(0xffe45c,{shiny:.8}),[0,1.15,0])}},
{name:'Comète',col:'#ff7a2f',suit:0xff8a3d,sleeve:0xffffff,pants:0xffffff,shoes:0xff5a4e,skin:0xa8683f,nose:0x8f5230,hair:0x35180f,eye:0x5a2c12,blush:'#ff5a3c',
 dress(h,k,b){
  add(b,rbox(1.1,1.1,.5,.2),toon(0xdfe6f5),[0,1.2,-.62]);for(const s of[-1,1])add(b,cap(.16,.5),toon(0xff5a4e),[s*.42,1.15,-.95]);
  add(b,rbox(.56,.36,.14,.08),toon(0xdfe6f5),[0,1.16,.68],{r:[-.1,0,0]});[0xff4d4d,0xffd23c,0x37c8ff].forEach((c,i)=>add(b,sphere,toon(c,{shiny:.8}),[(i-1)*.15,1.17,.78],{s:.055}));
  add(b,torus(.72,.15),toon(W,{shiny:.5}),[0,1.98,0],{r:[Math.PI/2,0,0]});
  const hr=toon(0x35180f);[[0,.72,.2,.4],[-.42,.66,.18,.36],[.42,.66,.18,.36],[-.75,.4,.0,.33],[.75,.4,0,.33],[0,.75,-.3,.45],[-.5,.55,-.4,.45],[.5,.55,-.4,.45],[-.2,.78,.38,.24],[.22,.78,.38,.24]].forEach(p=>add(k,sphere,hr,p.slice(0,3),{s:p[3]}));
  const g=new THREE.Mesh(sphere,glass(0xbdeeff));g.scale.set(1.42,1.36,1.36);g.position.y=.1;g.renderOrder=5;k.add(g);
  const a=group(k,[1.02,1.0,0]);a.rotation.z=-.6;add(a,cap(.04,.4),toon(0xdfe6f5),[0,.25,0]);h.beep=add(a,sphere,toon(0xff4d4d,{shiny:.9}),[0,.58,0],{s:.14})}},
{name:'Dusty',col:'#2f8cff',suit:0x3f9bff,pants:0x3a5487,shoes:0x7a3d18,skin:0xf0a873,nose:0xf07f5a,hair:0xc9501c,eye:0x1f5fa8,tall:1.12,
 torso:[[0,.52],[.4,.52],[.55,.75],[.58,1.15],[.52,1.55],[.34,1.85],[0,1.92]],glove:0xffe0a6,
 dress(h,k,b,arms){
  const v=lathe([[.6,.86],[.68,1.1],[.64,1.45],[.5,1.72]]);add(b,new THREE.LatheGeometry(v.parameters.points,44,.45,Math.PI*2-.9),toon(0x8f4a1f,{side:THREE.DoubleSide}),[0,0,0],{line:false});
  add(b,torus(.5,.08),toon(0x5c2c10),[0,.74,0],{r:[Math.PI/2,0,0],s:[1.08,1.08,1.4]});add(b,rbox(.3,.22,.1,.05),toon(GOLD,{shiny:.8}),[0,.74,.58]);
  add(b,extrude(star(.17),.04,.03),toon(GOLD,{shiny:.8}),[.36,1.36,.57],{r:[0,.5,0]});
  add(b,torus(.38,.13),toon(0xff4d4d),[0,1.83,0],{r:[Math.PI/2,0,0]});const tr=new THREE.Shape();tr.moveTo(-.34,.1);tr.lineTo(.34,.1);tr.lineTo(0,-.38);tr.closePath();add(b,extrude(tr,.04,.04),toon(0xff4d4d),[0,1.72,.5],{r:[-.25,0,0]});
  const hr=toon(0xc9501c);add(k,sphere,hr,[0,.12,-.4],{s:[.98,.84,.66]});for(const s of[-1,1])add(k,cap(.1,.36),hr,[s*.9,-.02,.22]);
  for(const s of[-1,1])add(k,sphere,hr,[s*.21,-.25,.93],{s:[.28,.13,.13],r:[0,s*.25,-s*.3]});
  const hat=group(k,[0,.58,-.02]);hat.rotation.x=-.12;const hm=toon(0xb5692e);
  add(hat,warp(lathe([[0,-.06],[1.45,-.07],[1.58,0],[1.45,.07],[.7,.1],[0,.1]],50,56),q=>{q.z*=.86;q.y+=Math.max(0,Math.abs(q.x)-.55)**2*.62-Math.max(0,q.z-.6)*.14}),hm);
  add(hat,warp(lathe([[0,0],[.82,.02],[.8,.35],[.7,.8],[.5,.95],[0,.9]],50),q=>{if(q.y>.6)q.y-=.28*Math.exp(-(q.x*q.x)*14)}),hm);add(hat,torus(.82,.085),toon(0x5c2c10),[0,.16,0],{r:[Math.PI/2,0,0]})}},
{name:'Rita Riff',col:'#f0409a',suit:0x43356e,pants:0x2c2550,shoes:0xf0409a,skin:0xf4b98d,nose:0xf5907a,hair:0xff5fb0,eye:0x0d7f86,blush:'#ff4f8f',glove:0xf4b98d,
 dress(h,k,b,arms){
  add(b,extrude((()=>{const s=new THREE.Shape();s.moveTo(-.2,.42);s.lineTo(.2,.42);s.lineTo(.1,-.5);s.lineTo(-.1,-.5);s.closePath();return s})(),.03,.03),toon(W),[0,1.38,.56],{r:[-.2,0,0]});
  for(const s of[-1,1]){add(b,extrude((()=>{const q=new THREE.Shape();q.moveTo(0,.3);q.lineTo(s*.36,.16);q.lineTo(s*.1,-.34);q.closePath();return q})(),.05,.03),toon(0x5d4a96),[s*.12,1.52,.56],{r:[-.2,s*.2,0]});
   for(const a of[0,.16,.32])add(b,sphere,toon(0xe6ecff,{shiny:.9}),[s*(.5+a*.55),1.84-a*.35,.16],{s:.065})}
  add(b,torus(.56,.08),toon(0x1f1a3a),[0,.76,0],{r:[Math.PI/2,0,0]});add(b,extrude(star(.15),.04,.03),toon(0xe6ecff,{shiny:.8}),[0,.76,.6]);
  const hr=toon(0xff5fb0,{shiny:.35});add(k,sphere,hr,[0,.12,-.36],{s:[1.0,.92,.7]});add(k,sphere,hr,[0,.86,.02],{s:[.86,.5,.82],r:[.25,0,0]});
  add(k,sphere,hr,[0,1.16,.34],{s:[.72,.5,.66],r:[-.35,0,0]});add(k,cap(.26,.72),hr,[0,.98,.82],{r:[0,0,Math.PI/2]});add(k,sphere,hr,[0,1.42,-.12],{s:[.5,.36,.6],r:[.5,0,0]});
  for(const s of[-1,1]){add(k,cap(.11,.34),hr,[s*.9,-.02,.2]);add(k,extrude(star(.17),.03,.03),toon(GOLD,{shiny:.8}),[s*1.06,-.42,.08])}
  const g=group(b,[-.02,1.02,.86]);g.rotation.set(-.08,0,-.5);g.scale.setScalar(.86);const red=toon(0xff4d4d,{shiny:.5});
  add(g,rbox(.98,.62,.2,.1),red,[-.35,0,0]);add(g,sphere,red,[-.72,.12,0],{s:[.3,.42,.11]});add(g,sphere,red,[.02,.16,0],{s:[.24,.34,.11]});add(g,rbox(.5,.34,.05,.02),toon(W),[-.3,-.02,.12],{line:false});
  for(const x of[-.42,-.18])add(g,rbox(.09,.3,.06,.02),toon(0x2a1538),[x,0,.15],{line:false});add(g,rbox(1.3,.17,.12,.05),toon(0x9a5a2b),[.75,0,.06]);add(g,rbox(.34,.28,.12,.05),red,[1.5,.04,.05]);for(const x of[1.4,1.5,1.6])add(g,sphere,toon(GOLD),[x,.22,.05],{s:.05})}},
{name:'Capitaine Palourde',col:'#3450a8',suit:0x4766c4,pants:0x4766c4,shoes:0x8a4a22,skin:0xffc9a8,nose:0xff7f6b,hair:0xffffff,eye:0x2f6fb0,
 torso:[[0,.42],[.5,.42],[.86,.72],[.88,1.15],[.66,1.6],[.4,1.86],[0,1.93]],sh:.64,glove:0xe8a04a,
 dress(h,k,b){
  const cu=toon(0xe0803c,{shiny:.5}),cd=toon(0xe0803c,{side:THREE.DoubleSide}),R=1.36,pts=[];for(let i=0;i<=40;i++){const a=.86+(Math.PI-.86)*i/40;pts.push(new THREE.Vector2(Math.max(.001,R*Math.sin(a)),R*Math.cos(a)))}
  const g=new THREE.LatheGeometry(pts,44);g.rotateX(Math.PI/2);add(k,g,cd,[0,.08,-.06],{recv:false});const z=R*Math.cos(.86)-.06,r=R*Math.sin(.86);
  add(k,torus(r,.13),toon(GOLD,{shiny:.6}),[0,.08,z]);for(let i=0;i<10;i++){const a=i/10*6.283+.3;add(k,sphere,cu,[Math.cos(a)*r,.08+Math.sin(a)*r,z+.13],{s:.07})}
  for(const s of[-1,1]){add(k,lathe([[0,0],[.42,0],[.42,.16],[.3,.2],[0,.2]]),toon(GOLD),[s*1.24,.1,-.1],{r:[0,0,-s*Math.PI/2]});add(k,sphere,toon(0x8fe0ff,{shiny:.9}),[s*1.42,.1,-.1],{s:[.08,.27,.27]})}
  add(k,cap(.13,.2),cu,[0,1.5,-.2]);add(k,torus(.24,.07),toon(0xff4d4d),[0,1.72,-.2],{r:[Math.PI/2,0,0]});
  const w=toon(W);[[0,-.68,.62,.34],[-.36,-.56,.6,.3],[.36,-.56,.6,.3],[-.64,-.32,.5,.25],[.64,-.32,.5,.25]].forEach(p=>add(k,sphere,w,p.slice(0,3),{s:p[3]}));for(const s of[-1,1])add(k,sphere,w,[s*.2,-.27,.93],{s:[.28,.13,.13],r:[0,s*.25,s*.25]});
  add(b,torus(.62,.17),cu,[0,1.86,0],{r:[Math.PI/2,0,0]});add(b,torus(.86,.07),toon(0x8a4a22),[0,.86,0],{r:[Math.PI/2,0,0]});add(b,rbox(.34,.26,.1,.05),toon(GOLD,{shiny:.8}),[0,.86,.92]);
  const an=group(b,[0,1.32,.86]);an.rotation.x=-.2;add(an,torus(.09,.035),toon(W),[0,.2,0]);add(an,cap(.04,.3),toon(W),[0,-.02,0]);add(an,torus(.19,.045,Math.PI),toon(W),[0,-.06,0],{r:[0,0,Math.PI]})}},
{name:'Professeur Boulon',col:'#e2453f',suit:0xf4f6ff,pants:0x5d6480,shoes:0x3a2a57,skin:0xffd2b0,nose:0xff9a8a,hair:0xffe14d,eye:0x4b8f1d,glove:0x7be04a,tall:1.06,
 torso:[[0,.34],[.74,.32],[.8,.44],[.64,.9],[.58,1.3],[.48,1.62],[.33,1.86],[0,1.92]],
 dress(h,k,b){
  const sh=new THREE.Shape();sh.moveTo(-.2,.4);sh.lineTo(.2,.4);sh.lineTo(0,-.36);sh.closePath();add(b,extrude(sh,.03,.03),toon(0x37c8ff),[0,1.46,.51],{r:[-.2,0,0]});
  for(const s of[-1,1])add(b,sphere,toon(0xff4d4d),[s*.17,1.78,.46],{s:[.18,.13,.08],r:[0,0,s*.25]});add(b,sphere,toon(0xff4d4d),[0,1.78,.5],{s:.08});
  for(const y of[1.0,.76,.52])add(b,sphere,toon(0x5d6480),[.0,y,.63+(1-y)*.24],{s:.05});
  [[-.36,.72,.6,0x7be04a,.13],[-.22,.55,.72,0x7be04a,.07],[.42,1.02,.46,0xff8fc4,.11],[.38,.5,.67,0xffb52e,.1]].forEach(p=>add(b,sphere,toon(p[3]),p.slice(0,3),{s:[p[4],p[4]*1.15,.05],r:[-.15,p[0]*1.1,0],line:false}));
  add(b,rbox(.3,.3,.06,.03),toon(0xdfe6f5),[.3,1.24,.5],{r:[-.15,.5,0]});for(const[x,c]of[[.24,0xff4d4d],[.33,0x2f8cff]])add(b,cap(.03,.2),toon(c),[x,1.4,.5],{line:false});
  const hr=toon(0xffe14d);add(k,sphere,hr,[0,.1,-.34],{s:[.97,.86,.68]});
  const up=new THREE.Vector3(0,1,0);[[-1,.1,-.1,.9],[-.98,.5,-.1,1.05],[-.7,.9,-.15,1.0],[-.3,1.1,-.2,1.1],[.12,1.12,-.15,1.15],[.5,1,-.2,1.05],[.86,.72,-.1,1.05],[1,.28,-.1,.95],[-.95,-.25,-.2,.7],[.95,-.15,-.2,.7],[-.55,.8,-.7,.9],[.3,.9,-.7,.9],[0,.1,-1.1,.7],[-.6,.1,-.9,.8],[.6,.1,-.9,.8]].forEach(([x,y,z,l])=>{const d=new THREE.Vector3(x,y,z).normalize(),m=add(k,new THREE.ConeGeometry(.25,l,14),hr,d.clone().multiplyScalar(.72+l*.36).toArray());m.quaternion.setFromUnitVectors(up,d)});
  const g=group(k,[0,.62,.0]);g.rotation.x=-.5;add(g,torus(.86,.07),toon(0x5c2c10),[0,.06,-.08],{r:[Math.PI/2,0,0],line:false});for(const s of[-1,1]){add(g,lathe([[0,-.1],[.31,-.1],[.33,.12],[.24,.16],[0,.14]]),toon(0xb5692e),[s*.33,.08,.78],{r:[Math.PI/2,0,-s*.25]});add(g,sphere,toon(0x2f9c6b,{shiny:.9}),[s*.36,.08,.92],{s:[.21,.21,.08],r:[0,s*.25,0]})}}},
{name:'Marcel',col:'#12a3b4',suit:0x58d3dc,pants:0x58d3dc,shoes:0x2fa9b8,skin:0xb9f3f0,nose:0x2f7fa8,hair:0x2fa9b8,eye:0x7a3a12,blush:'#ff8fb0',glove:0x8be8ea,
 torso:[[0,.36],[.56,.36],[.94,.7],[.96,1.12],[.72,1.6],[.42,1.86],[0,1.93]],sh:.68,
 dress(h,k,b,arms){
  const f=toon(0x58d3dc),dn=new THREE.Vector3(0,1,0),tuft=(p,x,y,z,d,l=.42,r=.17)=>{const m=add(p,new THREE.ConeGeometry(r,l,12),f,[x,y,z]);m.quaternion.setFromUnitVectors(dn,d.normalize())};
  [[.62,.9,13,0],[1.02,.99,13,.24],[1.4,.86,11,0]].forEach(([y,r,n,o])=>{for(let i=0;i<n;i++){const a=(i+o*2)/n*6.283;if(Math.sin(a)>.86&&y>.9)continue;tuft(b,Math.cos(a)*r,y,Math.sin(a)*r,new THREE.Vector3(Math.cos(a)*.55,-1,Math.sin(a)*.55))}});
  add(b,sphere,toon(0xb9f3f0),[0,1.0,.42],{s:[.6,.56,.6],line:false});
  for(let i=0;i<17;i++){const a=-.55+i/16*(Math.PI+1.1);const x=Math.cos(a),y=Math.sin(a);tuft(k,x*.98,y*.92,-.05,new THREE.Vector3(x,y*.9-.25,.05),.5,.22)}
  add(k,sphere,f,[0,.06,-.28],{s:[1.06,.98,.78]});
  for(const s of[-1,1])add(k,new THREE.ConeGeometry(.075,.2,12),toon(W),[s*.2,-.36,.86]);
  const red=toon(0xff4d4d),wh=toon(W);add(b,torus(.56,.19),red,[0,1.84,.02],{r:[Math.PI/2,0,0]});const t=group(b,[.34,1.62,.72]);t.rotation.set(-.25,0,.12);for(let i=0;i<5;i++)add(t,rbox(.36,.21,.14,.05),i%2?wh:red,[0,-.02-i*.18,0]);
  const hat=group(k,[.34,.84,.1]);hat.rotation.set(.1,0,-.34);hat.scale.setScalar(.82);add(hat,lathe([[0,0],[.54,0],[.5,.3],[.3,.56],[0,.62]]),toon(0x8a4bf0));add(hat,torus(.52,.13),toon(GOLD),[0,.02,0],{r:[Math.PI/2,0,0]});add(hat,sphere,toon(W),[0,.72,0],{s:.2})}}];
export const byId=Object.fromEntries(['pistache','zinzin','comete','dusty','rita','palourde','boulon','marcel'].map((k,i)=>[k,CAST[i]]));

// présentateur à tête de télé
export function makeHost(){
  const root=new THREE.Group(),b=group(root),legs=[-1,1].map(s=>limb(b,[s*.27,.72,0],s,0x2d2a5c,0x1b1238,true));
  add(b,lathe([[0,.5],[.42,.5],[.6,.8],[.62,1.2],[.52,1.65],[.32,1.88],[0,1.94]]),toon(0xe8315f));
  const sh=new THREE.Shape();sh.moveTo(-.22,.42);sh.lineTo(.22,.42);sh.lineTo(0,-.4);sh.closePath();add(b,extrude(sh,.03,.03),toon(W),[0,1.42,.56],{r:[-.12,0,0]});
  for(const s of[-1,1])add(b,sphere,toon(GOLD),[s*.19,1.78,.5],{s:[.2,.15,.09],r:[0,0,s*.25]});add(b,sphere,toon(GOLD),[0,1.78,.55],{s:.09});
  const arms=[-1,1].map(s=>limb(b,[s*.54,1.64,0],s,0xe8315f,W));
  const head=group(b,[0,1.92,0]),k=group(head,[0,.95,0]);
  add(k,rbox(2.5,1.9,1.25,.38),toon(0xffb52e),[0,0,0]);add(k,rbox(1.72,1.42,.2,.1),toon(0x7a3512),[-.26,.02,.6]);
  const tex=canvasTex(512,416,()=>{});const scr=add(k,rbox(1.52,1.22,.16,.08),toon(0x173a4a),[-.26,.02,.66],{line:false});
  const pl=new THREE.Mesh(new THREE.PlaneGeometry(1.46,1.17),new THREE.MeshBasicMaterial({map:tex,toneMapped:false}));pl.position.set(-.26,.02,.75);k.add(pl);
  add(k,sphere,toon(0xe8315f,{shiny:.9}),[.92,.42,.64],{s:[.17,.17,.12]});add(k,sphere,toon(0x19b5b0,{shiny:.9}),[.92,.0,.64],{s:[.17,.17,.12]});for(const y of[-.36,-.5,-.64])add(k,cap(.03,.26),toon(0x7a3512),[.92,y,.63],{r:[0,0,Math.PI/2],line:false});
  const ant=[-1,1].map(s=>{const a=group(k,[s*.2,.92,-.1]);a.rotation.z=-s*.5;add(a,cap(.045,.9),toon(0x5d6480),[0,.5,0]);add(a,sphere,toon(0xe8315f,{shiny:.9}),[0,1.05,0],{s:.15});return a});
  add(k,sphere,toon(0x5d6480),[0,.95,-.1],{s:[.36,.16,.26]});
  const mic=group(arms[1].h,[0,0,.1]);mic.rotation.x=1.2;add(mic,cap(.075,.4),toon(0x2d2a5c),[0,.16,0]);add(mic,sphere,toon(0xc9d2e6,{shiny:.8}),[0,.52,0],{s:.19});
  function draw(t,pose){const g=tex.ctx;g.fillStyle='#8ff0e0';g.fillRect(0,0,512,416);g.fillStyle='#7be3d4';for(let y=0;y<416;y+=26)g.fillRect(0,y,512,12);
    const perdu=pose==='perdu', bl=pose==='sleep'||(t%3.4)<.13,dx=perdu?Math.sin(t*7)*24:Math.sin(t*.7)*14;g.fillStyle='#2a1538';
    for(const x of[160,352]){g.beginPath();g.ellipse(x+dx,150,34,bl?5:perdu && x===352?22:56,0,0,7);g.fill();if(!bl){g.fillStyle='#fff';g.beginPath();g.ellipse(x+dx-10,126,12,17,0,0,7);g.fill();g.fillStyle='#2a1538'}}
    g.fillStyle='#ff8fa8';for(const x of[84,428]){g.beginPath();g.ellipse(x+dx,236,38,24,0,0,7);g.fill()}
    const o=pose==='talk'||pose==='wave'?22+Math.abs(Math.sin(t*11))*62:34;g.beginPath();g.moveTo(170+dx,248);g.quadraticCurveTo(256+dx,266,342+dx,248);g.quadraticCurveTo(256+dx,262+o*2.1,170+dx,248);g.closePath();g.fillStyle='#6d1230';g.fill();g.lineWidth=13;g.lineJoin='round';g.strokeStyle='#2a1538';g.stroke();
    g.fillStyle='rgba(255,255,255,.35)';g.beginPath();g.moveTo(40,0);g.lineTo(130,0);g.lineTo(30,200);g.lineTo(0,200);g.lineTo(0,80);g.fill();tex.needsUpdate=true}
  return{host:true,root,b,legs,arms,head,k,ant,draw,anim:'talk',ph:0,frozen:0}}

export function animate(h,t,dt){
  if(h.frozen)return;const k=t+h.ph,e=Math.min(1,dt*12),to=(o,p,v)=>o[p]+=(v-o[p])*e;
  let y=0,sq=1+Math.sin(k*2.8)*.02,L=[.32,.35,-.15],R=[.32,.35,-.15],lx=0,rx=0,hx=0,hz=Math.sin(k*1.5)*.05,lean=0,mood='smile',brow=0;
  const a=h.anim;
  if(a==='wave'){L=[2.35,.35+Math.sin(k*9)*.45,0];hz=.1+Math.sin(k*3)*.06;mood='open';brow=.05}
  if(a==='talk'){R=[.55,1.5,-.9];L=[.7+Math.sin(k*2.3)*.35,.7+Math.sin(k*3.1)*.3,-.4];hz=Math.sin(k*2.2)*.07}
  if(a==='cheer'){const j=Math.abs(Math.sin(k*5.2));y=j*.62;sq=.9+j*.17;L=[2.6+Math.sin(k*10)*.2,.2,0];R=[...L];lx=j*.5;rx=-j*.35;mood='open';brow=.08}
  if(a==='sad'){hx=.3;L=R=[.1,.05,-.1];sq=.96;mood='sad';brow=-.05;hz=Math.sin(k*1.2)*.03}
  if(a==='run'){const s=Math.sin(k*15);y=Math.abs(Math.cos(k*15))*.2;lx=s*1.05;rx=-s*1.05;L=[.35,.3,-s*1.1];R=[.35,.3,s*1.1];lean=.2;mood='open'}
  if(a==='hop'){L=R=[2.2,.3,0];lx=.5;rx=-.4;mood='open'}
  if(a==='sleep'){hx=.42;hz=.12+Math.sin(k*1.1)*.03;L=R=[.06,.05,0];sq=1+Math.sin(k*1.6)*.035;h.blink=-.05}
  if(a==='ligote'){L=R=[.03,.08,0];const s=Math.sin(k*13);hz=s*.09;y=Math.abs(Math.sin(k*6))*.12;mood='sad';brow=-.06}
  if(a==='peur'){L=[2.2+Math.sin(k*18)*.15,1.1,0];R=[2.2-Math.sin(k*18)*.15,1.1,0];y=Math.abs(Math.sin(k*11))*.22;lx=Math.sin(k*11)*.35;rx=-lx;hz=Math.sin(k*17)*.07;mood='open';brow=.12}
  if(a==='perdu'){L=[1.9,1.2,-.3];R=[.4,.3,0];hz=Math.sin(k*2.2)*.24;hx=Math.sin(k*1.7)*.1;mood='sad';brow=.05}
  if(a==='lance'){R=[1.6,.2,-1.9];L=[.6,.4,.5];lean=.28;lx=.5;rx=-.4;mood='open';brow=-.04}
  if(a==='bravo'){const s=Math.sin(k*13);L=[.75,1.35+s*.22,-1.1];R=[.75,1.35+s*.22,-1.1];y=Math.abs(Math.sin(k*4))*.08;mood='open'}
  if(a==='slimed'){L=[1.3+Math.sin(k*14)*.12,.3,0];R=[1.3-Math.sin(k*14)*.12,.3,0];hz=Math.sin(k*16)*.07;mood='sad';brow=-.06}
  h.b.position.y=y;const T=h.tall||1;h.b.scale.set(2-sq,sq*T,2-sq);to(h.b.rotation,'x',lean);to(h.head.rotation,'x',hx);to(h.head.rotation,'z',hz);
  [L,R].forEach((v,i)=>{const s=i?1:-1,m=h.arms[i];to(m.a.rotation,'z',s*v[0]);to(m.e.rotation,'z',s*v[1]);to(m.a.rotation,'x',v[2])});
  to(h.legs[0].a.rotation,'x',lx);to(h.legs[1].a.rotation,'x',rx);
  if(h.host){h.draw(t,a);h.ant.forEach((m,i)=>m.rotation.z=(i?-1:1)*(.5+Math.sin(k*4+i)*.06));return}
  h.mood(mood);h.blink-=dt;if(h.blink<-.12){h.blink=1.4+Math.random()*3;h.look=[(Math.random()-.5)*.13,(Math.random()-.5)*.1]}
  const bl=h.blink<0?.08:1;h.eyes.forEach(q=>q.scale.y+=(bl-q.scale.y)*Math.min(1,dt*35));
  h.pups.forEach((p,i)=>{to(p.position,'x',(i?-.04:.04)+h.look[0]);to(p.position,'y',h.look[1])});
  h.brows.forEach(w=>{to(w.position,'y',.6+brow);to(w.rotation,'z',Math.PI/2-w.s*(mood==='sad'?-.35:.12))});
  if(h.beep)h.beep.scale.setScalar(.14+Math.max(0,Math.sin(t*5))*.03)}
