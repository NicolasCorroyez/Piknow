// La pyramide de la finale (marches roses et violettes : la zone des malus) et l’estrade du podium
import {THREE,toon,add,group,sphere,cap,rbox,torus,lathe,extrude,star,canvasTex,inkText} from './kit.js';
export function pyramide(scene){
  const g=group(scene),N=10,H=.95,haut=i=>(i+1)*H,devant=i=>-4+(16-1.5*i)/2,large=i=>19-1.62*i;g.visible=false;
  for(let i=0;i<N;i++){add(g,rbox(large(i),H,16-1.5*i,.14),toon(i===9?0xffc42e:i>3?[0xe8409a,0x8a4bf0][i%2]:[0xffc42e,0xff9a3d][i%2]),[0,haut(i)-H/2,-4]);
    const t=canvasTex(128,128,c=>inkText(c,String(i+1),64,68,i===9?76:88,'#fff'));for(const s of[-1,1]){const m=new THREE.Mesh(new THREE.PlaneGeometry(.95,.95),new THREE.MeshBasicMaterial({map:t,transparent:true}));m.position.set(s*(large(i)/2-.85),haut(i)-H/2,devant(i)+.02);g.add(m)}
    const n=Math.round(large(i)/1.7);for(let k=1;k<n;k++)add(g,extrude(star(.17),.02,.02),toon(0xfff0b8),[(k/n-.5)*(large(i)-2.4),haut(i)-H/2,devant(i)+.01],{line:false,cast:false})}
  add(g,lathe([[0,-.8],[34,-.8],[35,-.4],[34,0],[0,0]],30,60),toon(0xf7b96a),[0,0,-8]);
  const cup=group(g,[0,13.4,-4]),m=toon(0xffd23c,{shiny:.9});add(cup,lathe([[0,-1.1],[.7,-1.1],[.72,-.9],[.2,-.7],[.18,-.35],[.7,0],[.95,.55],[1,1.1],[.85,1.12],[0,.7]]),m);for(const s of[-1,1])add(cup,torus(.42,.1),m,[s*1.05,.55,0]);add(cup,extrude(star(.36),.06,.04),toon(0xe8315f),[0,.5,.93],{r:[-.2,0,0]});
  const nuages=[[-15,10,-12,1.5],[15.5,12.5,-13,1.8],[-17,4,-9,1.2],[17,4.6,-9,1.3],[-26,7,-13,1.6]].map(([x,y,z,s])=>{const c=group(g,[x,y,z]);[[0,0,0,1],[1,-.15,.1,.75],[-1,-.12,.1,.8],[.45,.5,0,.7],[-.4,.45,-.1,.75],[1.7,-.35,0,.45],[-1.7,-.3,0,.5]].forEach(p=>add(c,sphere,toon(0xffffff),p.slice(0,3),{s:p[3],cast:false}));c.scale.setScalar(s);c.x=x;return c});
  return{g,cup,place(marche,i,n){const s=Math.max(0,Math.min(N,marche)-1),l=Math.min(large(s)/2-1.5,5.7);return new THREE.Vector3(n<2?0:(i/(n-1)*2-1)*l,haut(s),devant(s)-.4)},
    rendu(t){cup.rotation.y=t*1.2;cup.position.y=13.4+Math.sin(t*2)*.18;nuages.forEach((c,i)=>c.position.x=c.x+Math.sin(t*.25+i*2)*1.1)}}}

export function estrade(scene,ampoule){
  const g=group(scene);g.visible=false;
  const B=[[0,4.1,0xffc42e],[-4.1,2.8,0xc9d2e6],[4.1,1.9,0xe0904a]].map(([x,h,c],i)=>{const b=group(g,[x,-h-1,-.6]);add(b,rbox(3.8,h,3.4,.22),toon(c,{shiny:.3}),[0,h/2,0]);add(b,rbox(4.05,.34,3.65,.15),toon(0xfff0c4),[0,h-.12,0]);
    const t=canvasTex(640,460,()=>{}),m=new THREE.Mesh(new THREE.PlaneGeometry(...(i<2?[3.5,2.5]:[2.2,1.57])),new THREE.MeshBasicMaterial({map:t,transparent:true}));m.position.set(0,i<2?h-1.55:.86,1.72);b.add(m);
    if(!i)for(let k=0;k<7;k++)ampoule(b,(k/6-.5)*3.5,h-.12,1.86,k,.13);
    return{b,h,x,t:0,dur:.7,leve:0,ecrire(nom){const c=t.ctx;c.clearRect(0,0,640,460);inkText(c,String(i+1),320,130,210,'#fff');let s=92;do{c.font=`${s}px "Titan One"`;s-=4}while(c.measureText(nom).width>540);inkText(c,nom,320,330,s,'#fff');t.needsUpdate=true}}});
  const cour=group(scene),or=toon(0xffd23c,{shiny:.9});cour.visible=false;add(cour,lathe([[.62,-.2],[.7,-.2],[.74,.12],[.66,.14],[.6,-.18]]),toon(0xffd23c,{shiny:.9,side:THREE.DoubleSide}));for(let i=0;i<7;i++){const a=i/7*6.283;add(cour,new THREE.ConeGeometry(.17,.6,12),or,[Math.cos(a)*.69,.36,Math.sin(a)*.69]);add(cour,sphere,toon([0xe8315f,0x2f8cff][i%2],{shiny:.9}),[Math.cos(a)*.7,.72,Math.sin(a)*.7],{s:.1})}
  return{g,B,cour,
    monter(i,dur=.7){B[i].leve=1;B[i].dur=dur},poser(i){B[i].leve=B[i].t=1},zero(){B.forEach(b=>{b.leve=b.t=0});cour.visible=false},
    sommet:i=>B[i].h+B[i].b.position.y+.05,
    rendu(dt){B.forEach(b=>{b.t=b.leve?Math.min(1,b.t+dt/b.dur):0;const u=1-b.t,e=1-u*u*(1-b.t*1.2*u);b.b.position.y=-(b.h+1)*(1-Math.min(1.03,e))})}}}
