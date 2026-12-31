// Les trois portes du vote et l’objet qui représente chaque catégorie
import {THREE,toon,add,group,sphere,cap,rbox,torus,lathe,extrude,star,canvasTex} from './kit.js';
import {cat} from '../persos.js';
const W=0xffffff,OR=0xffc42e,ENCRE=0x2a1538;
export const OBJETS={
  cinema(g){add(g,rbox(1.7,1.05,.2,.08),toon(0x4a3670),[0,-.1,0]);const c=add(g,rbox(1.75,.3,.22,.08),toon(W),[0,.62,0],{r:[0,0,.22]});for(const x of[-.5,0,.5])add(c,rbox(.22,.32,.24,.04),toon(0x4a3670),[x,0,0],{line:false})},
  sport(g){add(g,sphere,toon(0xff7a2f),[0,.1,0],{s:.8});for(const r of[[0,0,0],[0,Math.PI/2,0],[Math.PI/2,0,0]])add(g,torus(.8,.035),toon(ENCRE),[0,.1,0],{r,line:false})},
  musique(g){const m=toon(0xa25cf5,{shiny:.6});for(const x of[-.5,.52]){add(g,sphere,m,[x-.12,-.45+(x>0?.14:0),0],{s:[.36,.27,.22],r:[0,0,.35]});add(g,cap(.075,.95),m,[x+.16,.12+(x>0?.14:0),0])}add(g,rbox(1.2,.28,.2,.08),m,[.17,.76,0],{r:[0,0,.14]})},
  jeux(g){const m=toon(0x5b62e0,{shiny:.4});add(g,rbox(1.5,.8,.34,.17),m,[0,.1,0]);for(const s of[-1,1])add(g,sphere,m,[s*.72,-.22,0],{s:[.32,.5,.22],r:[0,0,s*.35]});add(g,rbox(.42,.14,.12,.04),toon(W),[-.42,.16,.2],{line:false});add(g,rbox(.14,.42,.12,.04),toon(W),[-.42,.16,.2],{line:false});[[.42,.32,0xffc42e],[.58,.16,0xff4f7b],[.26,.16,0x5fd36f],[.42,0,0x37c8ff]].forEach(([x,y,c])=>add(g,sphere,toon(c),[x,y,.2],{s:[.085,.085,.07],line:false}))},
  tele(g){add(g,rbox(1.8,1.35,.6,.22),toon(OR),[0,.05,0]);add(g,rbox(1.2,.95,.1,.08),toon(0x7a3512),[-.18,.05,.3]);add(g,rbox(1.04,.8,.1,.07),toon(0x8ff0e0,{shiny:.6}),[-.18,.05,.35],{line:false});for(const y of[.28,.02])add(g,sphere,toon(0xe8315f,{shiny:.8}),[.64,y,.32],{s:[.11,.11,.07]});for(const x of[-1,1]){add(g,cap(.035,.6),toon(0x5d6480),[x*.2,1.05,0],{r:[0,0,-x*.45]});add(g,sphere,toon(0xe8315f),[x*.36,1.38,0],{s:.09});add(g,cap(.06,.2),toon(0x7a3512),[x*.55,-.75,0],{r:[0,0,x*.3]})}},
  tech(g){add(g,rbox(1.02,1.85,.2,.14),toon(0x2d2a5c),[0,.1,0]);add(g,rbox(.84,1.5,.1,.07),toon(0x6cc4ff,{shiny:.5}),[0,.14,.08],{line:false});[[-.2,.5,0xff4f7b],[.2,.5,0xffc42e],[-.2,.12,0x5fd36f],[.2,.12,0xa25cf5],[-.2,-.26,0xff8a1f],[.2,-.26,0xffffff]].forEach(([x,y,c])=>add(g,rbox(.28,.28,.08,.07),toon(c),[x,y,.13],{line:false}));add(g,sphere,toon(W),[0,-.73,.1],{s:[.07,.07,.03],line:false})},
  enfance(g){const m=toon(0xc98a4b);for(const x of[-1,1]){add(g,sphere,m,[x*.58,.72,-.05],{s:[.3,.3,.2]});add(g,sphere,toon(0xffd9a8),[x*.58,.72,.1],{s:[.17,.17,.12],line:false})}add(g,sphere,m,[0,.05,0],{s:[.86,.8,.6]});add(g,sphere,toon(0xffd9a8),[0,-.18,.42],{s:[.4,.32,.26]});add(g,sphere,toon(ENCRE,{shiny:.9}),[0,-.04,.68],{s:[.14,.1,.08],line:false});for(const x of[-1,1])add(g,sphere,toon(ENCRE,{shiny:.9}),[x*.3,.24,.54],{s:[.1,.13,.07],line:false});add(g,torus(.12,.028,Math.PI),toon(ENCRE),[0,-.27,.67],{r:[0,0,Math.PI],line:false})},
  tendances(g){const m=toon(0xff4f7b,{shiny:.8}),v=toon(0x4a2a8c,{shiny:.9});for(const x of[-1,1]){add(g,torus(.44,.12),m,[x*.56,.1,0]);add(g,sphere,v,[x*.56,.1,0],{s:[.4,.4,.08],line:false});add(g,cap(.06,.5),m,[x*1.08,.2,-.3],{r:[Math.PI/2,0,0]})}add(g,torus(.16,.07,Math.PI),m,[0,.14,0]);for(const[x,y,q]of[[-.75,.85,.17],[.85,.95,.23],[.1,-.75,.15]])add(g,extrude(star(q),.05,.03),toon(OR,{shiny:.8}),[x,y,.1])},
  d90(g){add(g,rbox(1.95,1.25,.26,.12),toon(0x3d3566),[0,.1,0]);add(g,rbox(1.66,.72,.1,.06),toon(0xfff0c4),[0,.24,.1]);add(g,rbox(1.66,.2,.1,.03),toon(0xff4f7b),[0,.48,.12],{line:false});add(g,rbox(.98,.36,.1,.08),toon(0x2a1538),[0,.16,.13],{line:false});for(const x of[-1,1]){add(g,torus(.13,.05),toon(W),[x*.3,.16,.2],{line:false});add(g,sphere,toon(ENCRE),[x*.45,-.38,.14],{s:[.06,.06,.03],line:false})}add(g,rbox(.9,.26,.12,.04),toon(0x5b5390),[0,-.38,.09])},
  d2000(g){const m=toon(0xc9d2e6,{shiny:.7}),h=group(g,[0,.52,-.06]);h.rotation.x=-.18;add(h,rbox(1.05,1.05,.18,.14),m);add(h,rbox(.8,.72,.1,.05),toon(0x6cc4ff,{shiny:.5}),[0,.04,.07],{line:false});const b=group(g,[0,-.52,.1]);b.rotation.x=.24;add(b,rbox(1.05,1.02,.2,.14),m);for(let i=0;i<9;i++)add(b,rbox(.22,.16,.08,.04),toon(i===4?0xff4f7b:0x5b62e0),[(i%3-1)*.3,.2-(i/3|0)*.25,.1],{line:false});add(g,cap(.045,.22),toon(0x5d6480),[.4,1.2,-.16])},
  d2010(g){add(g,rbox(1,1.8,.18,.15),toon(W),[0,.1,0]);add(g,rbox(.86,1.42,.1,.05),toon(0xffb3d1),[0,.12,.07],{line:false});add(g,sphere,toon(0xffd23c),[0,.2,.12],{s:[.3,.3,.08],line:false});for(const x of[-1,1])add(g,sphere,toon(ENCRE),[x*.1,.28,.2],{s:[.035,.055,.02],line:false});add(g,torus(.13,.025,Math.PI),toon(ENCRE),[0,.17,.2],{r:[0,0,Math.PI],line:false});const s=new THREE.Shape();s.moveTo(0,-.32);s.bezierCurveTo(-.62,.05,-.36,.48,0,.22);s.bezierCurveTo(.36,.48,.62,.05,0,-.32);add(g,extrude(s,.1,.05),toon(0xff4d4d,{shiny:.7}),[.66,.88,.22],{r:[0,0,-.2]})},
  d2020(g){add(g,rbox(1.5,1.2,.9,.34),toon(0xf4f6ff,{shiny:.6}),[0,.1,0]);add(g,rbox(1.16,.66,.12,.2),toon(0x173a4a),[0,.14,.42],{line:false});for(const x of[-1,1]){add(g,sphere,toon(0x5ff2e0,{shiny:.9}),[x*.26,.18,.49],{s:[.12,.17,.05],line:false});add(g,lathe([[0,0],[.2,0],[.2,.14],[0,.16]]),toon(0x16b3a6),[x*.74,.1,0],{r:[0,0,-x*Math.PI/2]})}add(g,cap(.05,.3),toon(0x5d6480),[0,.9,0]);add(g,sphere,toon(0xff4f7b,{shiny:.9}),[0,1.2,0],{s:.14})},
  perso(g){const s=new THREE.Shape();s.moveTo(0,-.75);s.bezierCurveTo(-1.5,.1,-.85,1.15,0,.5);s.bezierCurveTo(.85,1.15,1.5,.1,0,-.75);add(g,extrude(s,.26,.1),toon(0xff4f7b,{shiny:.7}),[0,.05,0])}};
const arche=(w,h)=>{const s=new THREE.Shape();s.moveTo(-w/2,0);s.lineTo(w/2,0);s.lineTo(w/2,h-w/2);s.absarc(0,h-w/2,w/2,0,Math.PI);s.closePath();return s};

const illustrations = new Map();
const chargeur = new THREE.TextureLoader();

function illustrer(porte, cle){
  let texture = illustrations.get(cle);
  if(!texture){
    texture = chargeur.load('/img/cat-' + cle + '.png');
    texture.colorSpace = THREE.SRGBColorSpace;
    illustrations.set(cle, texture);
  }
  porte.material.map = texture;
  porte.material.needsUpdate = true;
}

export function portes(parent,ampoule,{n=3,pas=6.1,dx=0,taille=1}={}){
  const l=Array.from({length:n},(_,i)=>{const u=i-(n-1)/2,g=group(parent,[u*pas+dx,0,-6.4]);g.rotation.y=-u*.14;g.scale.setScalar(taille);
    add(g,extrude(arche(4.1,6.1),.5,.12),toon(0xffe9b8),[0,0,-.2]);const fond=new THREE.Mesh(new THREE.ShapeGeometry(arche(3.1,5.5),30),new THREE.MeshBasicMaterial({color:0xfff3b0}));fond.position.z=.19;g.add(fond);
    const piv=group(g,[-1.5,0,.26]),mc=toon(W),mf=toon(W),me=toon(W);add(piv,extrude(arche(3,5.4),.14,.06),mc,[1.5,.04,0]);add(piv,rbox(1.9,1.5,.12,.12),mf,[1.5,1.15,.12]);add(piv,extrude(star(.62),.06,.05),toon(0xffe9b8),[1.5,3.4,.17]);add(piv,sphere,toon(OR,{shiny:.9}),[2.65,2.2,.28],{s:.2});
    const e=group(g,[0,6.75,.35]);add(e,rbox(5.3,1.3,.36,.18),me);const tex=canvasTex(1020,230,()=>{}),m=new THREE.Mesh(new THREE.PlaneGeometry(5.1,1.15),new THREE.MeshBasicMaterial({transparent:true,map:tex}));m.position.z=.2;e.add(m);
    for(let k=0;k<9;k++){const a=Math.PI*k/8;ampoule(g,Math.cos(a)*1.82,4.05+Math.sin(a)*1.82,.24,k,.13)}
    const v=group(g,[0,2.5,.85]);for(const r of[.62,-.62]){const p=add(v,rbox(4.7,.62,.18,.07),toon(0xb5692e),[0,0,r>0?0:.12],{r:[0,0,r]});for(const x of[-2.05,2.05])add(p,sphere,toon(0xdfe6f5,{shiny:.8}),[x,0,.1],{s:[.11,.11,.07]})}
    const pl=add(v,rbox(2.5,1.05,.2,.16),toon(0xe8315f),[0,0,.34],{r:[0,0,-.12]}),vt=canvasTex(480,200,(c)=>{c.font='120px "Titan One"';c.textAlign='center';c.textBaseline='middle';c.fillStyle='#fff';c.fillText('Fermé',240,108)}),vm=new THREE.Mesh(new THREE.PlaneGeometry(2.3,.96),new THREE.MeshBasicMaterial({transparent:true,map:vt}));vm.position.z=.12;pl.add(vm);v.visible=false;
    let illustration;
    if(n===3){
      const blason=group(g,[0,8.52,.38]);
      add(blason,rbox(3.2,2.38,.26,.12),toon(0xfff0c4));
      illustration=new THREE.Mesh(new THREE.PlaneGeometry(2.35,2.25),
        new THREE.MeshBasicMaterial({transparent:true,depthWrite:false,toneMapped:false}));
      illustration.position.z=.15;
      blason.add(illustration);
    }
    return{illustration,g,piv,mc,mf,me,tex,v,taille,objet:group(g,[0,8.5,.3]),ouvert:0,zoom:1,t:0}});
  let nom='';
  return{l,
    regler(cats,noms=cats){nom=cats.join();l.forEach((d,i)=>{const[cle,c,f]=cat(cats[i]);d.mc.color.set(c);d.me.color.set(c);d.mf.color.set(f);if(d.illustration)illustrer(d.illustration,cle);else{d.objet.clear();(OBJETS[cle]||OBJETS.perso)(d.objet)}d.ouvert=0;d.piv.rotation.y=0;d.zoom=1;d.v.visible=false;
      const g=d.tex.ctx;g.clearRect(0,0,1020,230);let t=138;do{g.font=`${t}px "Titan One"`;t-=4}while(g.measureText(noms[i]).width>940);g.textAlign='center';g.textBaseline='middle';g.lineJoin='round';g.lineWidth=t*.2;g.strokeStyle='#2a1538';g.strokeText(noms[i],510,122);g.fillStyle='#fff';g.fillText(noms[i],510,122);d.tex.needsUpdate=true})},
    // Quand quelqu’un impose sa porte, les autres sont condamnées
    condamner(i){l.forEach((d,k)=>{if(k!==i){d.v.visible=true;d.t=0}})},
    allume(i){l.forEach((d,k)=>d.zoom=k===i?1.09:1)},ouvrir(i){l[i].ouvert=1;l[i].zoom=1.05},
    devant(i,k,n){const c=l[i].g.position,m=Math.min(3,n);return[c.x*.97+(k%3-(m-1)/2)*(l.length>3?1.5:1.85)+(k>2?.5:0),-3.3+(k/3|0)*2]},
    rendu(t,dt){l.forEach((d,i)=>{const e=Math.min(1,dt*6);d.piv.rotation.y+=(-d.ouvert*1.9-d.piv.rotation.y)*e;d.objet.rotation.y=Math.sin(t*1.4+i)*.45;d.objet.position.y=8.5+Math.sin(t*2+i)*.1;d.g.scale.setScalar(d.g.scale.x+(d.zoom*taille-d.g.scale.x)*Math.min(1,dt*14));
      if(d.v.visible){d.t=Math.min(1,d.t+dt*3.5);const u=d.t-1;d.v.scale.setScalar(Math.max(.01,1+u*u*(2.7*u+1.7)))}})}}}
