// Les deux défis tactiles. Le serveur juge, l’écran suit.
import {touche} from './effets.js';
export function relier(h,net,vibre){let D=null,sel=null,fil=null,zone,svg,vu=0;
  const NS='http://www.w3.org/2000/svg',centre=(b,c)=>{const z=zone.getBoundingClientRect(),r=b.getBoundingClientRect();return[(c==='g'?r.right:r.left)-z.left,r.top+r.height/2-z.top]};
  const trait=(a,b,cl)=>{const l=document.createElementNS(NS,'line');[['x1',a[0]],['y1',a[1]],['x2',b[0]],['y2',b[1]]].forEach(([k,v])=>l.setAttribute(k,v));l.setAttribute('class',cl);svg.append(l);return l};
  const bouton=(c,i)=>zone.querySelector(`button[data-c="${c}"][data-i="${i}"]`),essai=(a,b)=>{const g=a.dataset.c==='g'?a:b,d=g===a?b:a;net.send({t:'relier',g:+g.dataset.i,d:+d.dataset.i,n:D.n})};
  const vise=e=>document.elementFromPoint(e.clientX,e.clientY)?.closest?.('#paires button');
  return{ecran(d){D=d;vu=0;sel=fil=null;const col=(l,c)=>h('div',{},l.map((t,i)=>{const b=h('button',{type:'button'},t);b.dataset.c=c;b.dataset.i=i;return b}));svg=document.createElementNS(NS,'svg');zone=h('div',{id:'paires'},col(d.gauche,'g'),col(d.droite,'d'));zone.append(svg);let de=null;
      zone.onpointerdown=e=>{const b=e.target.closest('button');if(!b||b.classList.contains('fait'))return;e.preventDefault();zone.setPointerCapture(e.pointerId);
        if(sel&&sel!==b&&sel.dataset.c!==b.dataset.c){essai(sel,b);sel.classList.remove('sel');sel=null;return}sel?.classList.remove('sel');sel=de=b;b.classList.add('sel');vibre(12);const p=centre(b,b.dataset.c);fil=trait(p,p,'fil')};
      zone.onpointermove=e=>{if(!fil)return;const z=zone.getBoundingClientRect();fil.setAttribute('x2',e.clientX-z.left);fil.setAttribute('y2',e.clientY-z.top)};
      zone.onpointerup=zone.onpointercancel=e=>{fil?.remove();fil=null;const b=e.type==='pointerup'&&vise(e);if(de&&b&&b!==de&&b.dataset.c!==de.dataset.c&&!b.classList.contains('fait')){essai(de,b);de.classList.remove('sel');sel=null}de=null};return zone},
    maj(f){for(const[g,d]of Object.entries(f.faits)){const a=bouton('g',g),b=bouton('d',d);if(!a.classList.contains('fait')){for(const x of[a,b]){x.classList.add('fait');x.style.setProperty('--h',+g*52+60)}trait(centre(a,'g'),centre(b,'d'),'ok').style.setProperty('--h',+g*52+60)}}
      if(f.coups>vu){vu=f.coups;const o=f.dernier;if(!o)return;vibre(o.ok?25:[60,40,60]);if(!o.ok)for(const x of[bouton('g',o.g),bouton('d',o.d)]){x.classList.remove('non');x.offsetWidth;x.classList.add('non')}}}}}

export function trier(h,net,vibre){let D=null,i=0,vu=0,carte,zone;
  const montre=()=>{zone.replaceChildren();if(i>=12)return;carte=h('div',{className:'mot'},D.elements[i]);if(D.elements[i+1]){const s=h('div',{className:'mot dessous'},D.elements[i+1]);zone.append(s)}zone.append(carte);let x0=null;
    carte.onpointerdown=e=>{x0=e.clientX;carte.setPointerCapture(e.pointerId)};carte.onpointermove=e=>{if(x0===null)return;const d=e.clientX-x0;carte.style.transform=`translateX(${d}px) rotate(${d/16}deg)`;carte.dataset.v=Math.abs(d)>45?(d<0?'g':'d'):''};
    carte.onpointerup=e=>{if(x0===null)return;const d=e.clientX-x0;x0=null;Math.abs(d)>45?choisir(d<0?0:1):(carte.style.transform='',carte.dataset.v='')};carte.onpointercancel=()=>{x0=null;carte.style.transform=''}};
  const choisir=c=>{if(i>=12||!net.send({t:'trier',i,cote:c,n:D.n}))return;vibre(15);const o=carte;o.style.transition='transform .22s ease-in,opacity .22s';i++;montre();zone.append(o);o.style.pointerEvents='none';requestAnimationFrame(()=>{o.style.transform=`translateX(${c?130:-130}%) rotate(${c?25:-25}deg)`;o.style.opacity=0});setTimeout(()=>o.remove(),240)};
  return{ecran(d,f){D=d;i=f.i;vu=f.coups;zone=h('div',{id:'mots'});montre();return h('div',{id:'tri'},zone,h('div',{id:'cotes'},[0,1].map(c=>h('button',{type:'button',...touche(()=>choisir(c))},d.cotes[c]))))},
    maj(f){if(f.coups>vu){vu=f.coups;if(!f.dernier)return;const z=document.querySelector('#tri');z.classList.remove('oui','non');z.offsetWidth;z.classList.add(f.dernier.ok?'oui':'non');if(!f.dernier.ok)vibre([60,40,60])}}}}
