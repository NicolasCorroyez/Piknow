import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import {mergeVertices} from 'three/examples/jsm/utils/BufferGeometryUtils.js';
export {THREE};
const grad=new THREE.DataTexture(new Uint8Array([135,205,255]),3,1,THREE.RedFormat);grad.needsUpdate=true;
export function toon(c,{shiny=0,...o}={}){
  const m=new THREE.MeshToonMaterial({color:c,gradientMap:grad,...o});
  m.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>',`
  vec3 vv=normalize(vViewPosition);float fr=1.-max(dot(normal,vv),0.);
  outgoingLight+=diffuseColor.rgb*smoothstep(.62,.66,fr)*smoothstep(-.1,.4,normal.y)*.4;
  float sp=max(dot(normal,normalize(vv+normalize(vec3(-.55,.9,.6)))),0.);
  outgoingLight+=vec3(smoothstep(.982,.986,sp))*${shiny.toFixed(2)};
  #include <opaque_fragment>`)};
  m.customProgramCacheKey=()=>'toon'+shiny;return m}
export const lineMat=new THREE.ShaderMaterial({side:THREE.BackSide,
  vertexShader:`void main(){vec4 p=modelViewMatrix*vec4(position,1.);vec3 n=normalize(normalMatrix*normal);p.xyz+=n*min(.0021*-p.z,.06);gl_Position=projectionMatrix*p;}`,
  fragmentShader:`void main(){gl_FragColor=vec4(.165,.082,.22,1.);}`});
const hulls=new WeakMap();
function hull(g){if(!hulls.has(g)){const h=new THREE.BufferGeometry();h.setAttribute('position',g.attributes.position.clone());if(g.index)h.setIndex(g.index.clone());
  const w=mergeVertices(h,1e-3);w.computeVertexNormals();hulls.set(g,w)}return hulls.get(g)}
export function add(parent,geo,mat,p=[0,0,0],{r,s,line=true,cast=true,recv=true}={}){
  const m=new THREE.Mesh(geo,mat);m.position.set(...p);if(r)m.rotation.set(...r);if(s)Array.isArray(s)?m.scale.set(...s):m.scale.setScalar(s);
  m.castShadow=cast;m.receiveShadow=recv;if(line){const l=new THREE.Mesh(hull(geo),lineMat);m.add(l)}parent.add(m);return m}
export const group=(parent,p=[0,0,0])=>{const g=new THREE.Group();g.position.set(...p);parent.add(g);return g};
export const sphere=new THREE.SphereGeometry(1,40,28);
export const cap=(r,l)=>new THREE.CapsuleGeometry(r,l,8,20);
export const rbox=(w,h,d,r=.12)=>new RoundedBoxGeometry(w,h,d,5,Math.min(r,w/2-.001,h/2-.001,d/2-.001));
export const torus=(R,r,a=Math.PI*2)=>new THREE.TorusGeometry(R,r,14,48,a);
export const lathe=(pts,n=48,k=44)=>new THREE.LatheGeometry(new THREE.SplineCurve(pts.map(p=>new THREE.Vector2(...p))).getPoints(n).map(v=>(v.x=Math.max(v.x,.001),v)),k);
export const extrude=(shape,d,b=.06)=>{const g=new THREE.ExtrudeGeometry(shape,{depth:d,bevelEnabled:true,bevelThickness:b,bevelSize:b,bevelSegments:3,curveSegments:24});g.translate(0,0,-d/2);return g};
export function star(R,r=R*.5,n=5){const s=new THREE.Shape();for(let i=0;i<n*2;i++){const a=Math.PI/2+i*Math.PI/n,q=i%2?r:R;s[i?'lineTo':'moveTo'](Math.cos(a)*q,Math.sin(a)*q)}s.closePath();return s}
export function warp(g,f){const p=g.attributes.position,v=new THREE.Vector3();for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i);f(v);p.setXYZ(i,v.x,v.y,v.z)}g.computeVertexNormals();return g}
export function canvasTex(w,h,draw){const c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d');draw(g,w,h);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;t.ctx=g;return t}
export function inkText(g,txt,x,y,size,fill='#fff',max=9999){g.font=`${size}px "Titan One"`;g.textAlign='center';g.textBaseline='middle';g.lineJoin='round';g.lineWidth=size*.2;g.strokeStyle='#2a1538';g.strokeText(txt,x,y,max);g.fillStyle=fill;g.fillText(txt,x,y,max)}
export const glass=(col,a=.12)=>new THREE.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{c:{value:new THREE.Color(col)},a:{value:a}},
  vertexShader:`varying vec3 n,v;void main(){vec4 p=modelViewMatrix*vec4(position,1.);n=normalize(normalMatrix*normal);v=normalize(-p.xyz);gl_Position=projectionMatrix*p;}`,
  fragmentShader:`varying vec3 n,v;uniform vec3 c;uniform float a;void main(){vec3 N=normalize(n);float f=1.-abs(dot(N,normalize(v)));vec4 o=vec4(c,a+smoothstep(.45,.5,f)*.18);
  float h=dot(N,normalize(vec3(-.55,.6,.75)));if(h>.965)o=vec4(1.,1.,1.,.9);float h2=dot(N,normalize(vec3(-.3,.82,.6)));if(h2>.992)o=vec4(1.,1.,1.,.9);if(f>.76)o=vec4(.165,.082,.22,1.);gl_FragColor=o;}`});
