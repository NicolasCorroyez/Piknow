import {PERSOS,POUV,perso,cat,annees,nomPorte,etoiles,fr,nb,connecter} from '../persos.js';
import {poser,touche} from './effets.js';
import {relier,trier} from './defis.js';
const $=s=>document.querySelector(s),E=$('#ecran'),D=$('#feuille');
const h=(t,a={},...c)=>{const e=document.createElement(t);for(const[k,v]of Object.entries(a))k.startsWith('on')?e.addEventListener(k.slice(2),v):k in e&&k!=='list'?e[k]=v:e.setAttribute(k,v);e.append(...c.flat(9).filter(x=>x!=null&&x!==false).map(x=>typeof x==='string'?fr(x):x));return e};
// Un téléphone de test ouvert sur le Mac a sa propre mémoire, pour en ouvrir plusieurs à la fois
const coffre=(()=>{try{return location.search.includes('test')?sessionStorage:localStorage}catch{return null}})();
const mem={get token(){try{return coffre.getItem('gm-token')}catch{return this.t}},set token(v){this.t=v;try{v?coffre.setItem('gm-token',v):coffre.removeItem('gm-token')}catch{}},get nom(){try{return coffre.getItem('gm-nom')||''}catch{return''}},set nom(v){try{coffre.setItem('gm-nom',v)}catch{}}};
const vibre=m=>{try{navigator.userActivation?.hasBeenActive!==false&&navigator.vibrate?.(m)}catch{}};
let S=null,fin=0,cle='',etape='nom',nom=mem.nom,erreur='',selfie=null,img=null,sorti=false;

const net=connecter({ouverture:()=>net.send({t:'hello',token:mem.token}),etat:(ok,remplace)=>{$('#reseau').hidden=ok;if(remplace)$('#reseau').textContent='Le jeu est ouvert dans un autre onglet de ce téléphone.'},
  message(m){
    if(m.t==='token'){mem.token=m.token;selfie='propose';sorti=false}
    else if(m.t==='oublie'){mem.token=null;selfie=null;img=null;etape='nom';sorti=!!m.sorti;cle='';D.open&&D.close()}
    else if(m.t==='erreur'){erreur=m.texte;if(m.champ==='nom')etape='nom';if(m.champ==='perso')etape='perso';if(m.champ==='photo')selfie='propose';cle='';rendre()}
    else if(m.t==='phone'){
      const memeQuestion=m.phase==='question'&&S?.phase==='question'&&S.q.n===m.q.n&&!S.paused&&!m.paused;
      S=m;
      rendre();
      if(!memeQuestion)fin=m.left===null?0:performance.now()+m.left;
    }}});

const ecran=(k,f,centre)=>{if(cle===k)return false;cle=k;E.className=centre?'centre':'';E.replaceChildren(...f().filter(Boolean));E.scrollTop=0;return true};
const couleurs=c=>['--f1','--f2','--f3'].forEach((v,i)=>document.body.style.setProperty(v,(c||['#1fbdb4','#37cfc2','#0d8a94'])[i]));
const portrait=()=>h('img',{className:'portrait',src:`/img/${S.me.char}.png`,alt:perso(S.me.char).nom});

function rendre(){if(!S)return;const me=S.me;$('#tete').hidden=!me;couleurs(me&&perso(me.char).c);
  if(!me)return inscription();
  $('#tete img').src=`/img/${me.char}.png`;$('#tete b').textContent=me.name;$('#tete i').textContent=S.finale?`Marche ${me.marche}`:nb(me.score);$('#tete').classList.toggle('turbo',!!me.turbo&&!['lobby','fin','podium'].includes(S.phase));$('#menu').hidden=!me.host||S.phase==='lobby';
  if(D.open)(D.quoi==='regler'?reglages:gerer)();
  if(S.phase!=='question')nettoyer();
  if(selfie&&['lobby','fin'].includes(S.phase))return selfie==='cadre'?cadrer():proposer();
  if(selfie)selfie=null;
  if(S.paused)return ecran('pause',()=>[carte('Pause','La partie reprend bientôt.')],true);
  if(S.q?.aveugle&&['observation','placement','question'].includes(S.phase))return aveugle();
  ({lobby:salon,fin:final,vote:vote,constat:constat,porte:porte,pouvoir:pouvoir,question:question,resultat:resultat,defiintro:defiIntro,defi:defi,defiresultat:defiResultat,podium:podium}[S.phase]||regarde)()}
const carte=(t,...x)=>h('div',{className:'carte'},h('h1',{},t),x.map(y=>typeof y==='string'?h('p',{},y):y));

// ─── Inscription ───
function inscription(){
  if(S.complet)return ecran('plein',()=>[carte('C’est complet !','6 joueurs sont déjà sur le plateau. Attends qu’une place se libère.')],true);
  if(etape==='nom')return ecran('nom'+erreur,()=>{const i=h('input',{type:'text',value:nom,maxLength:12,placeholder:'Ton pseudo',autocomplete:'off',autocapitalize:'words',spellcheck:false,enterKeyHint:'next'});i.setAttribute('aria-label','Ton pseudo');
    const ok=()=>{nom=i.value.trim();if(!nom){i.focus();return}mem.nom=nom;erreur='';etape='perso';cle='';i.blur();rendre()};
    return[h('div',{className:'logo'},'Power is Knowledge'),h('div',{className:'carte'},sorti&&h('p',{},'Tu as quitté la partie. Tu peux revenir quand tu veux.'),h('h1',{},'Comment tu t’appelles ?'),h('form',{onsubmit(e){e.preventDefault();ok()}},i,h('p',{className:'err'},erreur),h('button',{className:'fort',type:'submit'},'Continuer')))]},true);
  ecran('perso'+erreur,()=>[h('div',{className:'carte q'},h('h1',{},'Choisis ton personnage'),h('p',{className:'err'},erreur)),
    h('div',{id:'persos'},PERSOS.map(p=>{const b=h('button',{onclick(){erreur='';E.querySelectorAll('button').forEach(x=>x.disabled=true);vibre(20);net.send({t:'join',name:nom,char:p.id})||(cle='',rendre())}},h('img',{src:`/img/${p.id}.png`,alt:''}),h('span',{},p.nom),h('small',{},p.desc));b.style.setProperty('--p1',p.c[2]);b.style.setProperty('--p2',p.c[1]);b.dataset.id=p.id;return b})),
    h('button',{onclick(){etape='nom';erreur='';cle='';rendre()}},'Changer de pseudo')]);E.querySelectorAll('#persos button').forEach(b=>b.disabled=S.taken.includes(b.dataset.id))}

// ─── Selfie ───
const choisir=t=>h('label',{className:'bouton fort'},t,h('input',{type:'file',accept:'image/*',capture:'user',onchange(e){lire(e.target.files[0])}}));
const galerie=()=>h('label',{className:'bouton'},'Choisir dans mes photos',h('input',{type:'file',accept:'image/*',onchange(e){lire(e.target.files[0])}}));
function proposer(){ecran('selfie'+erreur,()=>[portrait(),h('div',{className:'carte'},h('h1',{},'Mets ta tête sur ton personnage'),h('p',{className:'err'},erreur),choisir('Prendre un selfie'),galerie(),h('button',{onclick(){selfie=null;erreur='';cle='';rendre()}},'Passer'))],true)}
function lire(f){if(!f)return;const u=URL.createObjectURL(f),i=new Image();i.onload=()=>{
    // On réduit tout de suite : les photos de téléphone sont énormes
    const k=Math.min(1,1400/Math.max(i.naturalWidth,i.naturalHeight)),c=document.createElement('canvas');c.width=i.naturalWidth*k;c.height=i.naturalHeight*k;c.getContext('2d').drawImage(i,0,0,c.width,c.height);URL.revokeObjectURL(u);img=c;selfie='cadre';erreur='';cle='';rendre()};
  i.onerror=()=>{erreur='Image illisible. Essaie avec une autre photo.';selfie='propose';cle='';rendre()};i.src=u}
function cadrer(){ecran('cadre',()=>{let x=0,y=0,z=1;const c=h('canvas',{id:'cadre',width:800,height:800}),g=c.getContext('2d'),doigts=new Map();let ecart=0;
    const ech=()=>Math.max(400/img.width,400/img.height)*z;
    const trace=(g,k)=>{g.setTransform(k,0,0,k,0,0);g.fillStyle='#fff';g.fillRect(0,0,400,400);const s=ech(),w=img.width*s,H=img.height*s;g.drawImage(img,200+x-w/2,200+y-H/2,w,H)};
    const dessine=()=>{const s=ech(),mx=Math.max(0,(img.width*s-400)/2)+90,my=Math.max(0,(img.height*s-400)/2)+90;x=Math.max(-mx,Math.min(mx,x));y=Math.max(-my,Math.min(my,y));trace(g,2);g.fillStyle='rgba(42,21,56,.7)';g.beginPath();g.rect(0,0,400,400);g.moveTo(384,200);g.ellipse(200,200,184,190,0,0,7,true);g.fill('evenodd');g.beginPath();g.ellipse(200,200,184,190,0,0,7);g.lineWidth=6;g.strokeStyle='#ffc42e';g.stroke()};
    const r=h('input',{type:'range',min:1,max:4,step:.01,value:1,oninput(){z=+r.value;dessine()}});r.setAttribute('aria-label','Zoom');
    const dist=()=>{const[a,b]=[...doigts.values()];return Math.hypot(a[0]-b[0],a[1]-b[1])};
    c.onpointerdown=e=>{c.setPointerCapture(e.pointerId);doigts.set(e.pointerId,[e.clientX,e.clientY]);if(doigts.size===2)ecart=dist()/z};
    c.onpointermove=e=>{const d=doigts.get(e.pointerId);if(!d)return;const k=400/c.clientWidth/(doigts.size||1);x+=(e.clientX-d[0])*k;y+=(e.clientY-d[1])*k;doigts.set(e.pointerId,[e.clientX,e.clientY]);if(doigts.size===2){z=Math.max(1,Math.min(4,dist()/ecart));r.value=z}dessine()};
    c.onpointerup=c.onpointercancel=e=>doigts.delete(e.pointerId);dessine();
    return[h('div',{className:'carte'},h('h1',{},'Place ton visage dans l’ovale'),c,r,h('button',{className:'fort',onclick(){const o=document.createElement('canvas');o.width=o.height=768;trace(o.getContext('2d'),768/400);if(net.send({t:'photo',data:o.toDataURL('image/jpeg',.86)})){selfie=null;img=null;vibre(30)}cle='';rendre()}},'C’est moi !'),choisir('Reprendre la photo'),h('button',{onclick(){selfie=null;img=null;cle='';rendre()}},'Annuler'))]},true)}

// ─── Partie ───
const joueurs=(gerable)=>h('ul',{className:'liste'},S.players.map(p=>h('li',{className:p.online?'':'off'},h('b',{},p.name+(p.id===S.me.id?' (toi)':p.bot?' (robot)':p.online?'':' (déconnecté)')),!gerable&&nb(p.score),gerable&&S.me.host&&p.id!==S.me.id&&h('button',{onclick(){if(this.dataset.sur)net.send({t:'kick',id:p.id});else{this.dataset.sur=1;this.textContent='Confirmer ?'}}},'Retirer'))));
const regler=r=>net.send({t:'regler',r});
const choix=(l,val,f)=>h('div',{className:'choix',style:`grid-template-columns:repeat(${l.length},1fr)`},l.map(([k,t])=>{const b=h('button',{type:'button',onclick(){f(k)}},t);b.setAttribute('aria-pressed',k===val);return b}));
function reglages(){if(!S.me?.host){D.close();return}const g=S.regl,jeu=!['lobby','fin'].includes(S.phase),k=JSON.stringify(g)+jeu;D.quoi='regler';if(D.dataset.k===k)return;D.dataset.k=k;const haut=D.scrollTop,cats=S.categories||[],reste=cats.length-g.sans.length;
  D.replaceChildren(h('h2',{},'Réglages'),...[!jeu&&[h('p',{},'Difficulté'),choix([['doux','Douce'],['normal','Normale'],['corse','Corsée']],g.niveau,v=>regler({niveau:v})),h('p',{},'Coup de pouce aux derniers'),choix([[true,'Oui'],[false,'Non']],g.turbo,v=>regler({turbo:v})),
    h('p',{},'Pouvoirs'),choix([['tous','Tous'],['reduits','Réduits'],['aucun','Aucun']],g.pouvoirs,v=>regler({pouvoirs:v})),h('p',{},'Défis tactiles'),choix([[true,'Oui'],[false,'Non']],g.defis,v=>regler({defis:v}))],
    h('p',{},'Volume de la télé'),choix([[0,'0'],[1,'1'],[2,'2'],[3,'3'],[4,'4']],g.volume,v=>regler({volume:v})),
    !jeu&&[h('p',{},'Thèmes (3 au minimum)'),h('div',{id:'cats'},cats.map(c=>{const[i,a]=cat(c),on=!g.sans.includes(c),b=h('button',{type:'button',disabled:on&&reste<=3,onclick(){regler({sans:on?[...g.sans,c]:g.sans.filter(x=>x!==c)})}},h('img',{src:`/img/cat-${i}.png`,alt:''}),c);b.setAttribute('aria-pressed',on);b.style.setProperty('--p',a);return b}))],
    h('button',{className:'fort',onclick(){D.close()}},'Fermer')].flat().filter(Boolean));D.scrollTop=haut}
const ouvreReglages=()=>h('button',{onclick(){D.dataset.k='';D.quoi='regler';D.showModal();reglages()}},'Réglages');
const formatPartie=()=>[h('p',{},'Durée de la partie'),choix([['courte','Courte'],['complete','Complète']],S.regl.format,v=>regler({format:v}))];
const lancer=t=>h('button',{className:'fort',onclick(){net.send({t:'start'})}},t);
const NIV={facile:'Facile',moyen:'Moyen',fort:'Fort'};let niveau='moyen';
const robots=()=>{const n=S.players.filter(p=>p.bot).length;return[S.players.length<6&&h('button',{onclick(){net.send({t:'robot',niveau})}},'Ajouter un robot'),n>0&&h('p',{},n>1?'Niveau des robots':'Niveau du robot'),
  n>0&&h('div',{className:'choix'},Object.entries(NIV).map(([k,t])=>{const b=h('button',{onclick(e){niveau=k;net.send({t:'niveau',niveau:k});[...e.currentTarget.parentNode.children].forEach(x=>x.setAttribute('aria-pressed',x===e.currentTarget))}},t);b.setAttribute('aria-pressed',k===niveau);return b}))]};
const photoBouton=()=>h('button',{onclick(){selfie='propose';erreur='';cle='';rendre()}},S.me.photoV?'Changer ma photo':'Ajouter ma photo');
function salon(){const m=S.me,seul=S.players.length<2;ecran('salon'+m.host+m.photoV+S.regl.format+S.players.map(p=>p.id+p.online),()=>m.host?
  [h('div',{className:'carte'},h('h1',{},'C’est toi qui lances !'),lancer(seul?'Essayer tout seul':'Lancer la partie'),formatPartie(),ouvreReglages(),joueurs(true),robots()),photoBouton()]
  :[portrait(),carte('Regarde la télé !',`${S.players.find(p=>p.id===S.hote)?.name||'Le premier joueur'} va lancer la partie.`),photoBouton(),h('button',{onclick(){if(this.dataset.sur)net.send({t:'quit'});else{this.dataset.sur=1;this.textContent='Confirmer ?'}}},'Quitter')],!m.host)}
const regarde=()=>ecran('regarde'+(S.q?.texte||S.phase+S.q?.cat+S.q?.n),()=>[!S.q?.texte&&portrait(),S.q?.texte?h('div',{className:'carte q'},h('p',{},S.q.cat),h('h1',{},S.q.texte)):carte(S.phase==='finaleintro'?'La grande finale !':S.phase==='attaque'?'Attention les têtes !':S.q?.cat||'C’est parti !',S.q?S.finale?'Le premier au sommet gagne !':`Question ${S.q.num} sur ${S.q.total}`:S.phase==='finaleintro'?`Tu pars de la marche ${S.me.marche}. ${S.regl.pouvoirs==='aucun'?'Le premier au sommet gagne !':'Attention : dès la marche 5, tu prends 2 malus à chaque question !'}`:'Regarde la télé !'),S.q?.texte&&h('div',{className:'carte q'},h('p',{},'Prépare ton doigt…'))],true);
const boutonPorte=(v,i,a={})=>{const[k,c,f]=cat(v.cats[i]),e=h('button',{type:'button',...a},h('img',{src:`/img/cat-${k}.png`,alt:''}),h('span',{},nomPorte(v,i)),h('small'));e.style.setProperty('--p1',f);e.style.setProperty('--p2',c);return e};
function vote(){const m=S.me,v=S.v,n=S.q.n,dec=v.type==='decennie';
  if(ecran('vote'+n,()=>[h('div',{id:'chrono'},h('i')),h('div',{className:'carte q'},h('h1',{id:'titre'}),h('p',{},dec?`Manche ${S.q.manche} sur ${S.q.manches}`:annees(S.q.dec))),
    h('div',{id:'portes',className:v.cats.length>3?'quatre':''},v.cats.map((_,i)=>boutonPorte(v,i,touche(()=>{vibre(30);net.send({t:'vote',i,n})}))))]))vibre(15);
  $('#titre').textContent=m.vote!==null?'C’est noté ! Tu peux changer d’avis.'.replace(' !','\u00a0!'):dec?'Choisis ta décennie':'Choisis ton thème';
  [...$('#portes').children].forEach((b,i)=>{b.classList.toggle('moi',m.vote===i);b.lastChild.textContent=m.vote===i?'Ton choix, secret':''})}
// L’obligation : un seul bouton, seulement pendant qu’on constate les votes
function constat(){const m=S.me,v=S.v,n=S.q.n;
  if(m.vote===null)return ecran('c0'+n,()=>[carte('Trop tard !','Tu n’as pas choisi de porte. Regarde la télé !')],true);
  if(ecran('c'+n+m.peutImposer,()=>[m.peutImposer&&h('div',{id:'chrono'},h('i')),h('div',{className:'carte q'},h('h1',{},m.peutImposer?'Ta porte ne gagne pas…':'Regarde la télé !'),h('p',{},m.peutImposer?'Tu peux l’imposer à tout le monde, une seule fois par partie.':m.impose?'Ta porte est en tête !':'Tu as déjà imposé une porte dans cette partie.')),
    h('div',{id:'portes',className:'une'},boutonPorte(v,m.vote,{disabled:!m.peutImposer,...(m.peutImposer?touche(()=>imposer(n)):{})})),m.peutImposer&&h('button',{type:'button',id:'impose',...touche(()=>imposer(n))},'J’impose ma porte !')],!m.peutImposer)&&m.peutImposer)vibre([40,40,40])}
const imposer=n=>{vibre([60,30,120]);net.send({t:'imposer',n});const b=$('#impose');if(b)b.disabled=true};
const porte=()=>{const v=S.v;ecran('porte'+S.q.n,()=>[h('div',{id:'portes',className:'une'},boutonPorte(v,v.gagnant,{disabled:true})),carte(v.impose?`${v.impose.id===S.me.id?'Tu imposes':v.impose.par+' impose'} : ${nomPorte(v,v.gagnant)}`:`${nomPorte(v,v.gagnant)} !`,'Regarde la télé !')],true)};
let nettoie=null;const nettoyer=()=>{nettoie?.();nettoie=null};
function aveugle(){
  const q=S.q,ouverte=S.phase==='question';
  ecran('aveugle'+q.n,()=>[
    h('div',{id:'chrono'},h('i')),
    h('strong',{id:'signal'}),
    h('div',{id:'reps',className:'aveugle'},q.reponses.map((texte,i)=>
      h('button',{type:'button',...touche(()=>{
        if(S.phase==='question'&&!$('#reps').classList.contains('fait')&&net.send({t:'answer',i,n:q.n}))marque(i)
      })},h('span',{},texte)))),
    h('p',{id:'etat'},' ')
  ]);
  $('#signal').textContent={observation:'Mémorise les quatre cases !',placement:'Téléphone derrière la tête !',question:'Top !'}[S.phase];
  for(const bouton of $('#reps').children)bouton.disabled=!ouverte;
  if(S.me.choice!==null)marque(S.me.choice)
}
function question(){const m=S.me,q=S.q;if(ecran('q'+q.n,()=>[h('div',{id:'chrono'},h('i')),h('div',{className:'carte q'},h('p',{},`${q.cat}${q.dec?`, années ${q.dec}`:''} ${etoiles(q.niveau)}`),h('h1',{},q.texte),q.consigne&&h('p',{},q.consigne)),h('div',{id:'reps'},q.reponses.map((r,i)=>h('button',{type:'button',...touche(()=>{if($('#reps').classList.contains('fait')||!net.send({t:'answer',i,n:q.n}))return;vibre(35);marque(i)})},h('b',{},'ABCD'[i]),h('span',{},r)))),h('p',{id:'etat'},[...new Set(m.effets.map(e=>e.par))].length?`Attaque de ${[...new Set(m.effets.map(e=>e.par))].join(' et ')} !`:' ')])){vibre(m.effets.length?[60,40,60]:15);nettoyer();
    const reste=(q.finale?5000:10000)-(S.dur-S.left);if(m.choice===null&&m.effets.length&&reste>300)requestAnimationFrame(()=>{if(cle==='q'+q.n)nettoie=poser($('#reps'),m.effets,reste,vibre)})}
  if(m.choice!==null)marque(m.choice)}
function marque(i){
  nettoyer();
  const reps=$('#reps');
  reps.classList.add('fait');
  reps.querySelectorAll('button').forEach((bouton,k)=>{
    bouton.classList.toggle('moi',k===i);
    bouton.disabled=true;
  });
  const confirmation=`Réponse ${'ABCD'[i]} verrouillée.`;
  if($('#etat').textContent!==confirmation)$('#etat').textContent=confirmation;
}
const place=r=>r===1?'Tu es en tête !':`Tu es ${r}e sur ${S.players.length}.`;
// ─── Pouvoirs ───
let arme=null,nPouv=0;
function pouvoir(){const m=S.me,n=S.q.n;if(nPouv!==n){nPouv=n;arme=null}
  if(m.attaque||!m.main)return ecran('pfait'+n,()=>[h('div',{id:'chrono'},h('i')),carte(m.attaque?.k?`${POUV[m.attaque.k].nom} pour ${S.players.find(p=>p.id===m.attaque.cible)?.name??''} !`:'Tu passes ton tour','Regarde la télé !')],true);
  const cartePouv=k=>{const b=h('button',{type:'button',onclick(){arme=k;vibre(20);pouvoir()}},h('img',{src:`/img/pouv-${k}.png`,alt:''}),h('span',{},POUV[k].nom),h('small',{},POUV[k].desc));b.style.setProperty('--p2',POUV[k].c[0]);b.style.setProperty('--p1',POUV[k].c[1]);return b};
  if(!arme){if(ecran('p1'+n,()=>[h('div',{id:'chrono'},h('i')),h('div',{className:'carte q'},h('h1',{},'Choisis ton pouvoir')),h('div',{id:'pouvs'},m.main.map(cartePouv)),h('button',{type:'button',onclick(){net.send({t:'pouvoir',k:null,n})}},'Passer mon tour')]))vibre(15);return}
  ecran('p2'+n+arme+S.players.map(p=>p.id),()=>[h('div',{id:'chrono'},h('i')),h('div',{className:'carte q'},h('h1',{},`${POUV[arme].nom} : sur qui ?`)),h('div',{id:'cibles'},[...S.players].filter(p=>p.id!==m.id).sort((a,b)=>a.rank-b.rank).map(p=>{const c=perso(p.char).c,b=h('button',{type:'button',onclick(){vibre([20,30,50]);net.send({t:'pouvoir',k:arme,cible:p.id,n})}},h('img',{src:`/img/${p.char}.png`,alt:''}),h('span',{},p.name),h('small',{},S.finale?`Marche ${p.marche}`:`${nb(p.score)} points`));b.style.setProperty('--p2',c[1]);b.style.setProperty('--p1',c[2]);return b})),h('button',{type:'button',onclick(){arme=null;pouvoir()}},'Changer de pouvoir')])}

// ─── Défis ───
const DEF={relier:relier(h,net,vibre),trier:trier(h,net,vibre)};
const defiIntro=()=>ecran('di'+S.defi.n,()=>[carte('Défi !',S.defi.titre,S.defi.type==='relier'?'Relie les paires en glissant ton doigt de l’une à l’autre.':'Glisse chaque mot à gauche ou à droite.','+100 si c’est juste, −50 si c’est faux.')],true);
function defi(){const f=S.me.defi,d=S.defi;if(!f)return regarde();if(f.fini)return ecran('df'+d.n,()=>[h('div',{id:'chrono'},h('i')),carte('Terminé !',`${nb(f.pts)} points. Regarde la télé !`)],true);
  if(ecran('d'+d.n,()=>[h('div',{id:'chrono'},h('i')),h('div',{className:'carte q'},h('h1',{},d.titre),h('p',{id:'pts'})),DEF[d.type].ecran(d,f)]))vibre(30);$('#pts').textContent=`${nb(f.pts)} points`;DEF[d.type].maj(f)}
const defiResultat=()=>{const m=S.me,f=m.defi,t=S.defi.type==='relier'?6:12;ecran('dr'+S.defi.n,()=>[portrait(),h('div',{className:'carte verdict '+(m.gain?'oui':'non')},h('h1',{},'+'+nb(m.gain||0)),h('p',{},f?`${f.bons} sur ${t}`:''),S.players.length>1&&h('p',{},place(m.rank)))],true)};
const podium=()=>ecran('podium',()=>[portrait(),carte('Regarde la télé !','Le podium arrive…')],true);
function resultat(){const m=S.me,q=S.q;if(S.finale){if(ecran('r'+q.n,()=>[portrait(),h('div',{className:'carte verdict '+(m.ok?'oui':'non')},h('h1',{},m.avance?`+${m.avance} marche${m.avance>1?'s':''}`:m.choice===null?'Trop tard !':'Raté !'),h('p',{},m.ok?(m.turbo?'Avec l’élan du retardataire !':m.avance>1?'Le plus rapide !':'Bonne réponse !'):`C’était : ${q.reponses[q.ok]}`),h('p',{},`Marche ${m.marche} sur 10${m.marche>=5&&m.marche<10&&S.regl.pouvoirs!=='aucun'?' : zone malus !':''}`))],true))vibre(m.ok?[40,60,40]:180);return}
  if(ecran('r'+q.n,()=>[portrait(),h('div',{className:'carte verdict '+(m.ok?'oui':'non')},h('h1',{},m.ok?'+'+nb(m.gain):m.choice===null?'Trop tard !':'Raté !'),h('p',{},m.ok?m.turbo?'Bonne réponse, avec le turbo !':'Bonne réponse !':`C’était : ${q.reponses[q.ok]}`),S.players.length>1&&h('p',{},place(m.rank)))],true))vibre(m.ok?[40,60,40]:180)}
function final(){const m=S.me;if(ecran('fin'+m.host+S.regl.format+S.players.map(p=>p.id),()=>[h('div',{className:'carte'},h('h1',{},m.rank===1?'Tu as gagné !':`Tu finis ${m.rank}e`),h('ol',{className:'liste'},[...S.players].sort((a,b)=>a.rank-b.rank).map(p=>h('li',{className:p.rank===1?'or':''},`${p.rank}.`,h('b',{},p.name+(p.id===m.id?' (toi)':'')),h('small',{},`marche ${p.marche}`),`${nb(p.score)} pts`))),
  m.host?[lancer('Rejouer'),formatPartie(),ouvreReglages(),h('button',{onclick(){net.send({t:'stop'})}},'Retour à l’accueil')]:h('p',{},'L’hôte peut relancer une partie.'))],true)&&m.rank===1)vibre([60,50,60,50,160])}

// ─── Menu de l’hôte ───
function gerer(){if(!S.me?.host||S.phase==='lobby'){D.close();return}
  D.quoi='gerer';const enJeu=S.phase!=='fin',k=S.paused+S.phase+S.players.map(p=>p.id+p.online);if(D.dataset.k===k)return;D.dataset.k=k;
  D.replaceChildren(h('h2',{},'Gérer la partie'),...[enJeu&&h('button',{className:'fort',onclick(){net.send({t:'pause'})}},S.paused?'Reprendre':'Mettre en pause'),enJeu&&h('button',{onclick(){net.send({t:'skip'})}},'Passer cette étape'),h('button',{onclick(){if(this.dataset.sur){net.send({t:'stop'});D.close()}else{this.dataset.sur=1;this.textContent='Confirmer l’arrêt ?'}}},'Arrêter la partie'),h('button',{onclick(){D.dataset.k='';reglages()}},'Réglages'),joueurs(true),h('button',{onclick(){D.close()}},'Fermer')].filter(Boolean))}
$('#menu').onclick=()=>{D.dataset.k='';D.quoi='gerer';D.showModal();gerer()};

function boucle(){if(['question','vote','pouvoir','defi'].includes(S?.phase)&&!S.paused){const c=$('#chrono');if(c){const r=Math.max(0,fin-performance.now());c.firstChild.style.transform=`scaleX(${r/S.dur})`;c.classList.toggle('vite',r<5000)}}requestAnimationFrame(boucle)}boucle();
for(const e of['gesturestart','dblclick','contextmenu'])document.addEventListener(e,x=>x.preventDefault(),{passive:false});
