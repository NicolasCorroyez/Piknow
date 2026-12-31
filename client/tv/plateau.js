// Le plateau : lumières, fond, scène, rideaux, confettis
import {THREE,toon,add,group,sphere,torus,lathe,extrude,star,warp} from './kit.js';
export const V=(...a)=>new THREE.Vector3(...a),calm=matchMedia('(prefers-reduced-motion: reduce)').matches;
export function plateau(tv,cadre){
const R=new THREE.WebGLRenderer({antialias:true,powerPreference:'high-performance'});let ratio=Math.min(devicePixelRatio,2);R.setPixelRatio(ratio);
R.shadowMap.enabled=true;R.shadowMap.type=THREE.PCFShadowMap;cadre.append(R.domElement);
const scene=new THREE.Scene(),cam=new THREE.PerspectiveCamera(30,1,6,130);
const size=()=>{const w=tv.clientWidth,h=tv.clientHeight;R.setSize(w,h);cam.aspect=w/h;cam.updateProjectionMatrix()};new ResizeObserver(size).observe(tv);size();
scene.add(new THREE.HemisphereLight(0xffffff,0xb79be0,1.55));
const sun=new THREE.DirectionalLight(0xfff3dc,2.5);sun.position.set(-7,17,15);sun.castShadow=true;Object.assign(sun.shadow.camera,{left:-19,right:19,top:20,bottom:-14,near:1,far:60});sun.shadow.mapSize.set(2048,2048);sun.shadow.bias=-.0006;sun.shadow.normalBias=.04;scene.add(sun);
// fond en rayons
const bg=new THREE.Mesh(new THREE.PlaneGeometry(150,90),new THREE.ShaderMaterial({depthWrite:false,uniforms:{t:{value:0},a:{value:new THREE.Color()},b:{value:new THREE.Color()},d:{value:new THREE.Color()}},
 vertexShader:`varying vec2 p;void main(){p=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
 fragmentShader:`varying vec2 p;uniform float t;uniform vec3 a,b,d;void main(){vec2 q=p-vec2(0.,-2.);float r=length(q),g=atan(q.y,q.x);float s=smoothstep(-.03,.03,sin(g*14.+t));vec3 c=mix(a,b,s);
 vec2 u=mat2(.707,-.707,.707,.707)*p*1.1;float dot_=length(fract(u)-.5),k=smoothstep(7.,34.,r)*.62;c=mix(c,d,1.-smoothstep(k-.03,k+.03,dot_));gl_FragColor=vec4(c,1.);}`}));
bg.position.z=-20;bg.renderOrder=-5;scene.add(bg);
const sky=(a,b,d)=>[a,b,d].forEach((c,i)=>bg.material.uniforms['abd'[i]].value.set(c).convertLinearToSRGB());

const CIELS={plateau:['#1fbdb4','#37cfc2','#0d8a94'],violet:['#7a4be8','#8d60f2','#4c25b0'],finale:['#ff9a5a','#ffb36b','#ff6f7d']};
const ciel=n=>['a','b','d'].forEach((u,i)=>bg.material.uniforms[u].value.set(CIELS[n][i]).convertLinearToSRGB());
const studio=group(scene),bulbs=[[],[]];
const onM=new THREE.MeshBasicMaterial({color:0xfffbe0}),offM=new THREE.MeshBasicMaterial({color:0xffb52e});
const bulb=(p,x,y,z,i,s=.17)=>bulbs[i%2].push(add(p,sphere,onM,[x,y,z],{s,cast:false,recv:false}));
// scène ronde
add(studio,lathe([[0,-1.3],[12.6,-1.3],[13,-1],[13,-.5],[12.7,-.14],[0,-.14]],80,90),toon(0xe8315f),[0,0,-1]);
const disc=(r,y,c,a0=0,a1=Math.PI*2)=>add(studio,new THREE.CircleGeometry(r,a1<1?16:90,a0,a1),toon(c),[0,y,-1],{r:[-Math.PI/2,0,0],line:false,cast:false});
disc(12.72,-.06,0xffd9a0);for(let i=0;i<12;i++)disc(12.72,-.03,0xff9a78,i*Math.PI/6,Math.PI/12);disc(8.6,-.012,0x2a1538);disc(8.45,.006,0xff6a55);
for(let i=0;i<34;i++){const a=Math.PI*(.04+.92*i/33);bulb(studio,Math.cos(a)*13.02,-.66,-1+Math.sin(a)*13.02,i,.22)}
// rideaux
const velvet=toon(0xd92358,{side:THREE.DoubleSide});
for(const s of[-1,1]){const g=warp(new THREE.PlaneGeometry(8,21,110,30),v=>{const y=(v.y+10.5)/21,p=1-.5*Math.exp(-((y-.33)**2)*26);const u=(v.x+4)/8;v.x=(u*8*p)*-s;v.z=Math.sin(u*34)*.42*p});
 add(studio,g,velvet,[s*16.4,8,-5],{line:false});add(studio,torus(1,.2),toon(0xffc42e),[s*14.5,4.4,-4.9],{r:[Math.PI/2,0,0],s:[2.15,.9,1]})}
for(let i=0;i<7;i++){const x=(i-3)*5;const g=warp(new THREE.PlaneGeometry(5.3,4,60,14),v=>{const u=v.x/2.65,y=(v.y+2)/4;v.y=2-(1-y)*(4.1-1.7*u*u);v.z=Math.sin(u*13)*.2+(1-y)*.5});add(studio,g,velvet,[x,12.9,-3.6+(i%2)*.25],{line:false});
 add(studio,sphere,toon(0xffc42e),[x+2.5,12.2,-2.9],{s:.36})}

const emblem=group(studio,[0,4.7,-6]);add(emblem,torus(4.1,.42),toon(0xffc42e),[0,0,0]);const em=new THREE.Mesh(new THREE.CircleGeometry(4.1,80),toon(0x7a4be8));em.position.z=-.1;emblem.add(em);add(emblem,extrude(star(3.3,1.75),.3,.15),toon(0xffe9b8),[0,.1,.1]);add(emblem,extrude(star(2.35,1.25),.2,.1),toon(0xff4f7b),[0,.1,.4]);for(let k=0;k<26;k++){const a=k/26*Math.PI*2;bulb(emblem,Math.cos(a)*4.1,Math.sin(a)*4.1,.42,k,.16)}

// confettis
const CN=190,conf=new THREE.InstancedMesh(new THREE.PlaneGeometry(.24,.36),new THREE.MeshBasicMaterial({side:THREE.DoubleSide}),CN),cd=[];conf.frustumCulled=false;scene.add(conf);
for(let i=0;i<CN;i++){conf.setColorAt(i,new THREE.Color([0xff4f7b,0xffc42e,0x35b558,0x2f8cff,0x8a4bf0,0xffffff][i%6]));cd.push({p:V(0,-99,0),v:V(),r:Math.random()*6})}
const party=(c,s=9)=>calm||cd.forEach(d=>{d.p.copy(c);d.v.set((Math.random()-.5)*s*1.7,Math.random()*s+4,(Math.random()-.2)*s)});


// feux d’artifice
const FN=5,FK=46,feu=new THREE.InstancedMesh(new THREE.SphereGeometry(.17,8,6),new THREE.MeshBasicMaterial(),FN*FK),fd=[];feu.frustumCulled=false;scene.add(feu);for(let i=0;i<FN*FK;i++){feu.setColorAt(i,new THREE.Color(0xffffff));fd.push({p:V(0,-99,0),v:V(),vie:0})}let fi=0;
function feux(c){if(calm)return;const l=[0xff4f7b,0xffc42e,0x5fd36f,0x4aa8ff,0xc07bff,0xffffff],a=l[Math.random()*6|0],b=l[Math.random()*6|0],o=fi++%FN*FK;for(let i=0;i<FK;i++){const d=fd[o+i],y=1-2*(i+.5)/FK,r=Math.sqrt(1-y*y),t=i*2.4;d.p.copy(c);d.v.set(Math.cos(t)*r,y,Math.sin(t)*r).multiplyScalar(i%3?7.5:4.6);d.vie=1;feu.setColorAt(o+i,new THREE.Color(i%3?a:b))}feu.instanceColor.needsUpdate=true}
// Baisse la qualité toute seule si l’image rame
let ms=16,vu=0;
function qualite(dt){if(document.hidden||dt>.4)return;ms+=(dt*1000-ms)*.03;vu+=dt;if(vu>4&&ms>24){if(ratio>.75){ratio=Math.max(.75,ratio*.75);R.setPixelRatio(ratio);size()}else R.shadowMap.enabled&&(R.shadowMap.enabled=sun.castShadow=false);vu=0}}
const M=new THREE.Matrix4(),q=new THREE.Quaternion(),eu=new THREE.Euler(),one=V(1,1,1),un=V();
let rayons=0,vitesse=.35;return{scene,cam,ciel,party,feux,emblem,studio,bulb,rayons:v=>vitesse=v,rendu(t,dt,reel){qualite(reel);rayons+=dt*vitesse;
 fd.forEach((d,i)=>{if(d.vie>0){d.vie-=dt*.75;d.v.multiplyScalar(1-dt*1.7);d.v.y-=dt*2.6;d.p.addScaledVector(d.v,dt)}q.identity();feu.setMatrixAt(i,M.compose(d.p,q,un.setScalar(Math.max(0,Math.min(1,d.vie*1.6)))))});feu.instanceMatrix.needsUpdate=true;
 const f=Math.floor(t*2.5)%2;bulbs.forEach((g,i)=>g.forEach(b=>b.material=i===f?onM:offM));if(!calm)bg.material.uniforms.t.value=rayons;
 cd.forEach((d,i)=>{if(d.p.y>-50){d.v.y-=dt*11;d.v.multiplyScalar(1-dt*.9);d.p.addScaledVector(d.v,dt);if(d.p.y<-3)d.p.y=-99}q.setFromEuler(eu.set(t*5+d.r,t*3+d.r,d.r));conf.setMatrixAt(i,M.compose(d.p,q,one))});conf.instanceMatrix.needsUpdate=true;
 R.render(scene,cam)}}}
