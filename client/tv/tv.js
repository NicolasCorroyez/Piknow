import {THREE,toon,add,group,torus,lathe,canvasTex,inkText} from './kit.js';
import {byId,makeHero,makeHost,animate} from './cast.js';
import {plateau,V,calm} from './plateau.js';
import {pyramide,estrade} from './finale.js';
import {ICONES,subir,flammes,POSE} from './pouvoirs3d.js';
import {dire} from './repliques.js';
import {son} from './son.js';
import {portes} from './portes.js';
import {perso,POUV,annees,nomPorte,etoiles,fr,nb,connecter} from '../persos.js';
const $=s=>document.querySelector(s),wait=ms=>new Promise(r=>setTimeout(r,ms)),txt=(s,x)=>{const e=$(s);if(e.textContent!==x)e.textContent=x};
const el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!==undefined)e.textContent=x;return e};
await Promise.all([document.fonts.load('40px "Titan One"'),document.fonts.load('700 20px "Baloo 2"')]);
{const T='Power is Knowledge',m=(T.length-1)/2,K=['#ff4f7b','#ffc42e','#5fd36f','#4aa8ff','#a873ff'];[...T].forEach((c,i)=>{if(c===' ')return $('#logo').append(' ');const s=el('span','',c);s.dataset.l=c;s.style.cssText=`--c:${K[i%5]};--r:${(i-m)*1.05+(i%2?-2.5:2.5)}deg;--y:${((i-m)/m)**2*.2}em`;$('#logo').append(s)})}

const tv=$('#tv'),P=plateau(tv,$('#stage')),{scene,cam}=P,D3=portes(P.studio,P.bulb),D4=portes(P.studio,P.bulb,{n:4,pas:5.15,dx:1.2,taille:.86}),PY=pyramide(scene),ES=estrade(scene,P.bulb);
const host=makeHost();host.root.scale.setScalar(1.08);scene.add(host.root);
let D=D3,S=null,fin=null,scenes=0,mode='',seconde=99,vuUneFois=false,parole=0;
const phase=(...l)=>l.includes(S?.phase),reste=()=>Math.max(0,(fin??0)-performance.now()),trie=()=>[...S.players].sort((a,b)=>a.rank-b.rank);

// ─── Joueurs ───
const acteurs=new Map(),act=id=>acteurs.get(id);
function plaque(a){const g=a.plate.ctx;g.clearRect(0,0,720,240);inkText(g,a.p.name,360,78,96,'#fff',640);inkText(g,nb(Math.round(a.vu)),360,180,84,'#ffe45c',640);a.plate.needsUpdate=true}
function creer(p){const h=makeHero(byId[p.char]),g=group(scene),pod=group(g);scene.add(h.root);
  add(pod,lathe([[0,0],[1.32,0],[1.42,.08],[1.36,.5],[1.24,.88],[1.12,1],[0,1]],50),toon(new THREE.Color(byId[p.char].col)));add(pod,torus(1.22,.1),toon(0xffc42e),[0,.94,0],{r:[Math.PI/2,0,0]});
  const plate=canvasTex(720,240,()=>{}),pl=new THREE.Mesh(new THREE.CylinderGeometry(1.38,1.5,.94,40,1,true,-.98,1.96),new THREE.MeshBasicMaterial({map:plate,transparent:true}));pl.position.y=.45;pod.add(pl);
  const bulle=el('div','etiq');bulle.hidden=true;$('#etiqs').append(bulle);
  const a={p,h,g,plate,bulle,vu:phase('resultat')?p.score-p.gain:p.score,pos:null,but:null,mv:null,ech:1,photoV:0,sub:new Map(),neuf:9};plaque(a);acteurs.set(p.id,a);fete(a,'cheer',2200);return a}
function retirer(a){scene.remove(a.g,a.h.root);a.bulle.remove();acteurs.delete(a.p.id);for(const o of[a.g,a.h.root])o.traverse(m=>m.material?.map?.dispose())}
function photo(a){a.photoV=a.p.photoV;const im=new Image();im.onload=()=>{const c=document.createElement('canvas');c.width=c.height=768;const g=c.getContext('2d'),k=768/400;g.scale(k,k);g.save();g.beginPath();g.ellipse(200,200,184,190,0,0,7);g.clip();g.drawImage(im,0,0,400,400);g.restore();g.beginPath();g.ellipse(200,200,184,190,0,0,7);g.lineWidth=13;g.strokeStyle='#2a1538';g.stroke();a.h.photo(c);if(S.phase==='lobby'){fete(a,'cheer',1800);son.fx('pop')}};im.src=`/photo/${a.p.id}?v=${a.p.photoV}`}
// Une pose de base, et des poses passagères par-dessus
function fete(a,anim,ms){a.passager=anim;a.jusqua=performance.now()+ms}
const humeur=f=>acteurs.forEach(a=>a.base=f(a.p));
const pose=a=>!a.p.online?'sleep':a.passager&&performance.now()<a.jusqua?a.passager:[...a.sub.keys()].map(k=>POSE[k]).find(Boolean)||a.base||'idle';
const courir=(a,x,z,fini)=>{a.mv={t:'cours',x,z,fini}},sauter=(a,to,{dur=.45,arc=1.4,fini}={})=>{a.mv={t:'saut',de:a.pos.clone(),to,k:0,dur,arc,fini}},tomber=(a,to,h=11,fini)=>{a.pos=to.clone();a.pos.y+=h;a.mv={t:'chute',to,v:0,fini}};
// Où se place chacun selon le décor
function placeDe(p,i,n){
  if(mode==='portes')return V((i-(n-1)/2)*Math.min(3,13/Math.max(1,n-1))+.6,0,4.6);
  if(mode==='pyramide')return PY.place(p.marche,i,n);
  if(mode==='podium'){const r=trie().findIndex(x=>x.id===p.id);return r<3?V(ES.B[r].x,0,-.6):V([-7.2,7.2,-9.3][r-3],0,[4.4,4.4,3.2][r-3])}
  const x=1.5+(i-(n-1)/2)*Math.min(3.3,(S.phase==='lobby'?13.1:14)/Math.max(1,n-1));return V(x,1.02,2.6-Math.abs(x-1.5)*.13)}
function placer(net){S.players.forEach((p,i)=>{const a=act(p.id),to=placeDe(p,i,S.players.length);if(net||!a.pos){a.pos=to.clone();a.mv=null;if(a.neuf&&!net&&mode==='plateau')tomber(a,to,9);a.neuf=0}
    if(mode==='plateau'){a.but=to;a.tourne=-(to.x-(S.phase==='lobby'?-3.3:0))*.022}else{a.but=null;a.tourne=0}})}
function decor(m){mode=m;const plat=m==='plateau';P.studio.visible=m!=='pyramide';PY.g.visible=m==='pyramide';ES.g.visible=m==='podium';for(const x of[D3,D4])x.l.forEach(d=>d.g.visible=m==='portes'&&x===D);P.emblem.visible=plat||m==='podium';ES.cour.visible=false;host.root.visible=true;nuit(false);P.rayons(.35);
  for(const a of acteurs.values()){a.g.visible=plat;a.h.root.visible=true;a.ech={plateau:1,portes:.84,pyramide:.7,podium:.92}[m];a.h.root.rotation.y=0;a.entre=false}placer(true)}

// ─── Effets des pouvoirs ───
const limite=()=>S.finale?5000:10000;
const veut=a=>phase('lecture')||phase('question')&&!a.p.pret&&S.dur-reste()<limite();
function frapper(a,k){if(!a.sub.has(k))a.sub.set(k,subir(k,a.h))}
function soigner(a){for(const[k,e]of a.sub)e.oter(),a.sub.delete(k)}
function effets(a){if(phase('attaque'))return;if(veut(a))for(const e of a.p.effets)frapper(a,e.k);else if(a.sub.size){soigner(a);if(phase('question'))son.fx('pop')}}
const vols=[];
function lancer({de,vers,k}){const a=act(de),b=act(vers);if(!a||!b)return;fete(a,'lance',650);const g=group(scene);ICONES[k](g);g.scale.setScalar(.01);const haut=x=>x.pos.clone().add(V(0,3*x.ech,.6));vols.push({g,a:haut(a),b:haut(b),k:0,arrive(){scene.remove(g);frapper(b,k);son.fx(k);b.note={x:POUV[k].nom,c:'pouv',t:performance.now()+1500};P.party(b.pos.clone().add(V(0,3*b.ech,1)),4)}});son.fx('lancer')}

// ─── Étiquettes au-dessus des têtes ───
function etiquette(a){const p=a.p;let t='',c='';const now=performance.now();
  if(a.note&&now<a.note.t){t=a.note.x;c=a.note.c}
  else if(mode==='portes'){if(!a.entre){t=p.name;c='nom'+(phase('vote')&&p.pret?' vote':'')}}
  else if(!p.online){t='Déconnecté';c='off'}
  else if(phase('question','pouvoir')&&p.pret){t=phase('question')?'Répondu':'Prêt';c='ok'}
  else if(phase('defi')){const d=S.defi.type==='relier';t=p.pret?'Fini !':`${d?p.bons:p.coups} / ${d?6:12}`;c=p.pret?'ok':''}
  else if(phase('defiresultat')){t='+'+nb(p.gain);c=p.gain?'gain':'rate'}
  else if(phase('resultat')&&etapeCorrection==='points'){t=S.finale?(p.avance?`+${p.avance} marche${p.avance>1?'s':''}`:p.choice===null?'Trop tard':'Raté'):p.gain?'+'+nb(p.gain):p.choice===null?'Trop tard':'Raté';c=p.ok?p.turbo?'gain turbo':'gain':'rate'}
  else if(p.turbo&&mode==='plateau'&&phase('lecture')){t='Turbo';c='turbo'}
  else if(phase('podium')&&trie().findIndex(x=>x.id===p.id)>2||mode==='pyramide'){t=p.name;c='nom'}
  a.tampon=mode==='plateau' && p.gain>0 && c.startsWith('gain');
  if(a.tampon)c+=' tampon';
  if(!a.h.root.visible)t='';
  a.bas=c.startsWith('nom');if(a.bulle.hidden!==!t)a.bulle.hidden=!t;if(a.vuC!==c){a.vuC=c;a.bulle.className='etiq '+c}if(t&&a.vuT!==t){a.vuT=t;a.bulle.textContent=fr(t)}a.bulle.style.setProperty('--c',perso(p.char).c[2])}

function synchro(){let neuf;const ids=new Set(S.players.map(p=>p.id));for(const a of[...acteurs.values()])if(!ids.has(a.p.id))retirer(a);
  for(const p of S.players){let a=act(p.id);if(!a){a=creer(p);neuf=p}const avant=a.p;a.p=p;if(p.pret&&!avant.pret&&phase('question','vote','pouvoir'))son.fx('ploc');if(phase('defi')&&p.coups>avant.coups)son.fx('pop',{a:[Math.min(6,p.bons)]});
    if(p.photoV>a.photoV)photo(a);const feu=p.turbo&&S.phase!=='podium'&&S.phase!=='fin'&&S.phase!=='lobby';if(feu&&!a.feu)a.feu=flammes(a.h);else if(!feu&&a.feu){a.feu.oter();a.feu=null}if(p.score<a.vu){a.vu=p.score;plaque(a)}effets(a)}
  if(mode==='plateau'||neuf)placer(false);
  if(neuf&&vuUneFois){son.fx('arrivee');if(S.phase==='lobby')say(dire(neuf.bot?'robot':'arrivee',neuf.name))}vuUneFois=true}

// ─── Le présentateur ───
// Ses répliques s’affichent dans une bulle. rire : avec un petit bruit comique
function gesteAnimateur(){
  if(S.paused)return 'sleep';
  if(phase('lobby'))return 'wave';
  if(phase('porte') && S.v?.egalite && !S.v.impose)return 'perdu';
  if(phase('attaque'))return 'peur';
  if(phase('resultat') && !S.finale){
    if(S.players.every(p=>!p.ok))return 'perdu';
    if(S.players.length>1 && S.players.every(p=>p.ok))return 'cheer';
  }
  return 'talk';
}
function say(x,rire){const b=$('#bubble');b.hidden=!x||phase('fin');b.textContent=fr(x||'');if(x){host.anim=gesteAnimateur();parole=performance.now()+4200}if(!b.hidden&&rire)son.fx('pouet',{dans:.15})}
const meilleur=()=>[...S.players].sort((a,b)=>b.gain-a.gain)[0];

// ─── Écrans ───
const VUES={lobby:{p:[-3.3,6.2,30],l:[-3.3,4.75,0]},jeu:{p:[0,6.4,30],l:[0,5.15,0]},portes:{p:[0,6.4,28.4],l:[0,5.35,-3]},pyramide:{p:[0,12.2,39],l:[0,8.4,-2]},cote:{p:[-9.7,11.8,40],l:[-9.7,7.1,-2]},podium:{p:[0,7.2,30],l:[0,5.6,0]},gagnant:{p:[0,8.4,17.5],l:[0,7.1,-1]},fin:{p:[4,7,31.5],l:[4,5.5,0]}};
let vue=VUES.lobby;const oeil=V(...vue.p),mire=V(...vue.l);
const montre=(...l)=>{for(const i of['logo','salon','quiz','banner','palmares','jauge','defi'])$('#'+i).hidden=!l.includes(i)};
function banniere(x,petit,c=''){const b=$('#banner');b.className=c;b.replaceChildren();if(petit)b.append(el('small','',fr(petit)));b.append(fr(x));b.style.animation='none';b.offsetWidth;b.style.animation=''}
const nuit=on=>$('#nuit').classList.toggle('on',on);
const plateauJeu=()=>{if(S.finale){vue=VUES.cote;P.ciel('finale');host.root.visible=false}else{vue=VUES.jeu;P.ciel('plateau');host.root.position.set(-9.1,0,2.4)}};
const titreQ=q=>`${q.cat}${q.dec?`, années ${q.dec}`:''}  ${etoiles(q.niveau)}`;
function quiz(){plateauJeu();montre('quiz');const q=S.q;txt('#quiz h1',fr(q.texte));txt('#quiz .cat',titreQ(q));txt('#quiz .aide',q.consigne|| (phase('question')?'Les réponses sont sur vos téléphones':q.finale?`Finale, question ${q.fi}`:`Question ${q.num} sur ${q.total}`));$('#quiz').className=S.phase+(q.finale?' cote':'');
  const A=$('#ans');if(!q.reponses){A.replaceChildren();return}
  if(A.childElementCount!==4||A.dataset.n!=q.n){A.dataset.n=q.n;A.replaceChildren(...q.reponses.map((r,i)=>{const b=el('div','rep a'+i);b.append(el('b','','ABCD'[i]),el('span','',fr(r)),el('em'));return b}))}
  if(phase('resultat'))[...A.children].forEach((b,i)=>{
    b.classList.add(i===q.ok?'good':'off');
    b.lastChild.replaceChildren(...S.players.filter(p=>p.choice===i).map(p=>{
      const image=el('img');
      image.src=p.photoV?`/photo/${p.id}?v=${p.photoV}`:`/img/${p.char}.png`;
      image.alt=image.title=p.name;
      image.style.backgroundColor=perso(p.char).c[0];
      return image;
    }));
  })}
let etapeCorrection='';
function faitMarquant(){
  const joueurs=S.players, bons=joueurs.filter(p=>p.ok);
  if(joueurs.length<2)return '';
  if(bons.length===joueurs.length)return 'Un sans-faute collectif !';
  if(bons.length===1 && joueurs.length>=3)return `${bons[0].name} a trouvé la réponse en solo !`;
  if(joueurs.every(p=>p.choice!==null && p.choice===joueurs[0].choice))return 'Tout le monde est tombé dans le même piège !';
  return '';
}
function avancerCorrection(){
  const ecoule=S.dur-(S.paused?S.left:reste());
  const rythme=Math.min(1,S.dur/4800);
  const etape=ecoule<1000*rythme?'reponse':ecoule<3100*rythme?'choix':'points';
  if(etape===etapeCorrection)return;
  etapeCorrection=etape;
  $('#quiz').dataset.etape=etape;
  if(etape!=='points')return;
  humeur(p=>p.ok?'cheer':'sad');
  if(S.finale){
    S.players.forEach((p,i)=>{
      if(!p.avance)return;
      sauter(act(p.id),PY.place(p.marche,i,S.players.length),{dur:.65,arc:1.5});
    });
    if(S.players.some(p=>p.avance))son.fx('marche',{a:[Math.max(...S.players.map(p=>p.marche))-1]});
  }else if(S.players.some(p=>p.ok)){
    P.party(V(act(meilleur().id).pos.x,5,3),7);
  }
}
function defi(){vue=VUES.jeu;host.root.position.set(-9.1,0,2.4);P.ciel('violet');const d=S.defi;montre('defi');$('#defi').className=S.phase;txt('#defi h1',fr(d.titre));txt('#defi .cat',S.phase==='defiresultat'?'Les solutions':d.type==='relier'?'Défi : relier':'Défi : trier');
  txt('#defi .regle',d.type==='relier'?'Relie les paires avec ton doigt : +100 par paire, −50 par erreur.':`Glisse chaque mot du bon côté : +100 si c’est juste, −50 sinon.`);
  $('#sol').replaceChildren(...(S.phase!=='defiresultat'?[]:d.type==='relier'?d.gauche.map((g,i)=>{const l=el('li');l.append(el('b','',g),el('span','',d.droite[d.sol[i]]));return l}):[0,1].map(c=>{const l=el('li','cote');l.append(el('b','',d.cotes[c]),el('span','',d.elements.filter((_,i)=>d.sol[i]===c).join(', ')));return l})))}

const planifie=(ms,f)=>{const moi=scenes;setTimeout(()=>moi===scenes&&f(),Math.max(0,ms))};
const ECRANS={
  lobby(){D=D3;decor('plateau');vue=VUES.lobby;P.ciel('plateau');montre('logo','salon');host.root.position.set(-7.8,0,.4);humeur(()=>'idle');son.musique('accueil');say(dire('attente'),true)},
  intro(){plateauJeu();montre('logo');humeur(()=>'cheer');P.party(V(1.5,6,3),9);son.musique(null);son.fx('fanfare');son.fx('bravo',{dans:.9});say(dire('intro'))},

  // Pendant le vote, personne ne bouge : les choix restent secrets
  vote(){const v=S.v,q=S.q,dec=v.type==='decennie';D.regler(v.cats,v.cats.map((_,i)=>nomPorte(v,i)));vue=VUES.portes;host.root.position.set(dec?-11.4:-10.4,0,dec?-.6:1.2);P.ciel('violet');montre('banner','jauge');humeur(()=>'idle');son.musique('vote');
    banniere(dec&&q.consigne?'Manche collective':dec?'Choisissez une décennie':'Choisissez un thème',dec&&q.consigne?q.consigne:dec?`Manche ${q.manche} sur ${q.manches}`:`${annees(q.dec)}, question ${q.num} sur ${q.total}`);
    const turbos=dec?S.players.filter(p=>p.turbo):[];if(turbos.length){son.fx('turbo',{dans:.4});say(dire('turbo',turbos.map(p=>p.name).join(' et ')))}else say(dire(dec?'decennie':'theme'),true)},
  // On constate les votes : chacun court vers sa porte. C’est le seul moment où l’on peut imposer la sienne.
  constat(){if(!vu.vote)ECRANS.vote();montre('banner','jauge');banniere('Voici les votes !',S.dur>3500?'Tu veux imposer ta porte ? C’est maintenant, sur ton téléphone':'');say(dire('constat'));
    S.players.forEach((p,i)=>{if(p.vote===null)return;const m=S.players.filter(x=>x.vote===p.vote),[x,z]=D.devant(p.vote,m.indexOf(p),m.length);planifie(i*110,()=>{courir(act(p.id),x,z);if(i%2===0)son.fx('pas')})})},
  porte(){const v=S.v,g=v.gagnant,nom=nomPorte(v,g);if(!vu.constat){ECRANS.vote();S.players.forEach(p=>{if(p.vote===null)return;const m=S.players.filter(x=>x.vote===p.vote),[x,z]=D.devant(p.vote,m.indexOf(p),m.length);act(p.id).pos=V(x,0,z)})}montre('banner');
    // La porte gagnante s’ouvre et tout le monde s’y engouffre
    const entrer=()=>{D.allume(-1);D.ouvrir(g);son.fx('porte');if(v.type==='decennie')son.fx('temps',{dans:.5});banniere(`${nom} !`,v.impose?`${v.impose.par} impose`:'C’est parti pour');if(!v.impose)say(dire('porte'));const d=D.l[g].g.position;P.party(V(d.x,5,-3),7);let k=0;
      for(const p of S.players){const a=act(p.id);if(p.vote!==g)fete(a,'sad',900);planifie(600+k++*200,()=>{courir(a,d.x,-6,()=>{a.entre=true;a.h.root.visible=false});if(k%2)son.fx('pas')})}};
    if(v.impose){const a=act(v.impose.id);D.condamner(g);son.fx('impose');$('#flash').animate([{opacity:.7},{opacity:0}],350);banniere(`${v.impose.par} impose sa porte !`,'','or');say(dire('impose',v.impose.par));humeur(p=>p.id===v.impose.id?'cheer':'peur');if(a)a.note={x:'J’impose !',c:'pouv',t:performance.now()+1600};return planifie(1700,()=>{humeur(()=>'idle');entrer()})}
    if(!v.egalite)return planifie(250,entrer);
    banniere('Égalité ! Tirage au sort…');say(dire('egalite'));const e=v.egalite,n=e.length*4+e.indexOf(g);let t=0;for(let k=0;k<=n;k++){planifie(t,()=>{D.allume(e[k%e.length]);son.fx('tirage',{a:[k]})});t+=45+k*k*(1000/(n*n*n/3+n*n))}planifie(1850,entrer)},

  pouvoir(){plateauJeu();montre('banner','jauge');banniere('Choisissez un pouvoir',S.finale?`Finale, question ${S.q.fi}`:`${S.q.cat}, années ${S.q.dec}`,S.finale?'cote':'');$('#jauge').className=S.finale?'cote':'';humeur(()=>'idle');son.musique('vote');say(dire('pouvoir'),true)},
  attaque(){plateauJeu();montre('banner');banniere('Attention les têtes !','',S.finale?'cote':'');say(dire('attaque'));S.attaques.forEach((x,i)=>planifie(450+i*1000,()=>lancer(x)))},

  observation(){plateauJeu();montre('banner');banniere('Mémorisez les quatre cases !','À l’aveugle · Regardez vos téléphones')},
  placement(){montre('banner');banniere('Téléphones derrière la tête !','Attendez la cloche')},
  lecture(){quiz();humeur(()=>'idle');son.musique(null);son.fx('roulement',{a:[2.2]});say(dire(avant==='pouvoir'?'paix':'lecture'))},
  question(){quiz();humeur(()=>'idle');son.fx('cloche');seconde=99;if(S.finale){const z=S.players.filter(p=>p.effets.some(e=>e.par==='la pyramide'));z.forEach(p=>act(p.id).note={x:'2 malus !',c:'pouv',t:performance.now()+1800});if(z.length)son.fx(z[0].effets.at(-1).k,{dans:.35})}const v=()=>phase('question')&&!S.paused?1+(S.finale?.22:.65)*Math.max(0,1-reste()/S.dur)**1.5:1;S.finale?son.musique('finale',{vitesse:v}):son.musique('question',{vitesse:v});if(!S.finale)say(dire('question'))},
  resultat(){
    quiz();say('');humeur(()=>'idle');
    etapeCorrection='';
    txt('#fait-marquant',faitMarquant());
    son.fx(S.players.some(p=>p.ok)?'bonne':'rate');
    if(!S.finale)son.musique('accueil',{delai:2.4});
    avancerCorrection();
  },

  defiintro(){defi();humeur(()=>'cheer');son.musique(null);son.fx('cloche');say(dire('defiintro'))},
  defi(){defi();humeur(()=>'idle');seconde=99;son.musique('defi');say(dire('defi'),true)},
  defiresultat(){defi();son.musique('accueil',{delai:2});const m=meilleur();humeur(p=>p.gain&&p.gain===m.gain?'cheer':p.gain?'bravo':'sad');son.fx(m.gain?'bonne':'rate');say(m.gain?dire('defiresultat',m.name):dire('personne'))},

  finaleintro(){vue=VUES.pyramide;P.ciel('finale');montre('banner');banniere('La grande finale',S.regl.pouvoirs==='aucun'?'Le premier au sommet gagne !':'Dès la marche 5 : 2 malus à chaque question !');host.root.visible=false;humeur(()=>'idle');son.musique('finale');son.fx('fanfare');$('#bubble').hidden=true;
    [...S.players].sort((a,b)=>a.marche-b.marche).forEach((p,k)=>{const i=S.players.indexOf(p),a=act(p.id);a.pos=PY.place(1,i,S.players.length);for(let m=2;m<=p.marche;m++)planifie(1300+k*420+(m-2)*330,()=>{fete(a,'hop',320);sauter(a,PY.place(m,i,S.players.length),{dur:.32,arc:1.1});son.fx('marche',{a:[m-1]})})})},

  // ─── Le podium : 3e, 2e, puis le grand spectacle pour le 1er ───
  podium(){vue=VUES.podium;P.ciel('violet');montre('banner');banniere('Le podium');host.root.position.set(10.6,0,1.4);$('#bubble').hidden=true;ES.zero();const l=trie(),n=l.length,deja=S.dur-reste(),T=n>2?{2:1200,1:4000,s:6500,0:9600}:n===2?{1:1200,s:3700,0:6800}:{s:800,0:3900},a_=(t,f)=>planifie(t-deja,f);
    humeur(()=>'bravo');l.slice(0,3).forEach(p=>act(p.id).h.root.visible=false);son.musique(null);son.fx('suspense',{a:[1.1]});
    for(const r of[2,1])if(T[r])a_(T[r],()=>{const a=act(l[r].id),b=ES.B[r];b.ecrire(l[r].name);ES.monter(r);son.fx('estrade');say(dire(r===2?'troisieme':'deuxieme',l[r].name));
      planifie(650,()=>{a.h.root.visible=true;a.r=r;tomber(a,V(b.x,b.h+.06,-.5),9,()=>{son.fx('bonne');fete(a,'cheer',2000);P.party(V(b.x,b.h+3,1.5),7);son.fx('bravo',{a:[1.6]})});banniere(l[r].name,r===2?'3e place':'2e place')})});
    a_(T.s,()=>{nuit(true);son.fx('suspense',{a:[3]});banniere('Et le pouvoir revient à…');say(dire('suspense'))});
    a_(T[0],()=>{const w=l[0],a=act(w.id),b=ES.B[0];a.r=0;b.ecrire(w.name);ES.monter(0,1.15);son.fx('estrade',{a:[1.1]});vue=VUES.gagnant;a.h.root.visible=true;a.spirale=performance.now();fete(a,'hop',1150);
      planifie(1150,()=>{nuit(false);$('#flash').animate([{opacity:.95},{opacity:0}],600);P.ciel('finale');P.rayons(2.6);montre('banner');banniere(`${w.name} gagne la partie !`,'','or');a.base='cheer';son.fx('fanfare');son.fx('bravo',{dans:.5,a:[4]});say(dire('gagnant',w.name));P.party(V(0,9,1.5),13);son.musique('fin',{delai:1.9});
        ES.cour.visible=true;ES.cour.t=0;planifie(560,()=>son.fx('couronne'));for(let i=0;i<9;i++)planifie(350+i*430,()=>{P.feux(V((i%2?1:-1)*(3+Math.random()*5),8+Math.random()*3.5,-3));if(i%2===0)son.fx('feu')})});
      planifie(3900,()=>vue=VUES.podium)})},
  fin(){vue=VUES.fin;P.ciel('finale');P.rayons(1.1);montre('banner','palmares');const l=trie();if(!vu.podium){ES.zero();l.slice(0,3).forEach((p,r)=>{const a=act(p.id);ES.B[r].ecrire(p.name);ES.poser(r);a.r=r;a.pos=V(ES.B[r].x,ES.B[r].h+.06,-.5)})}
    l.slice(0,3).forEach(p=>act(p.id).h.root.visible=true);ES.cour.visible=true;ES.cour.t??=1;humeur(p=>p.rank===1?'cheer':'bravo');host.root.position.set(16,0,0);banniere(`${l[0].name} gagne la partie !`,'','or gauche');son.musique('fin');say(dire('fin'));
    $('#palmares').replaceChildren(el('h2','','Classement'),...l.map((p,i)=>{const d=el('li',['or','argent','bronze'][i]||''),im=el('img'),t=el('span');im.src=p.photoV?`/photo/${p.id}?v=${p.photoV}`:`/img/${p.char}.png`;im.className=p.photoV?'ph':'';im.style.background=perso(p.char).c[0];t.append(el('strong','',p.name),el('small','',`Marche ${p.marche} sur 10`));d.append(el('b','',p.rank),im,t,el('i','',nb(p.score)));d.style.animationDelay=(l.length-1-i)*.22+'s';return d}));
    l.forEach((_,i)=>son.fx('pop',{dans:(l.length-1-i)*.22+.1,a:[l.length-i]}));for(let i=0;i<7;i++)planifie(900+i*1500,()=>{P.feux(V(-6+Math.random()*12,8.5+Math.random()*3,-3));if(i<4)son.fx('feu')})}};

// ─── Réception ───
const MODE={lobby:'plateau',intro:'plateau',vote:'portes',constat:'portes',porte:'portes',finaleintro:'pyramide',podium:'podium',fin:'podium'},modeDe=m=>MODE[m.phase]||(m.finale?'pyramide':'plateau'),cle=m=>m.phase+(m.q?.n??m.defi?.n??'');
let avant=null,vu={},qrVu='';
const tempsSondage=$('#temps-sondage');
let finSondage=0;
async function recevoir(m){const av=S;S=m;fin=m.left===null?null:performance.now()+m.left;son.volume(m.regl.volume);
  if(m.qr!==qrVu)$('#qr').innerHTML=qrVu=m.qr;txt('#lien',m.lien.replace('http://',''));
  const sondage=$('#sondage');
  sondage.hidden=!m.sondage;
  if(m.sondage){
    finSondage=performance.now()+m.resteSondage;
    tempsSondage.max=m.dureeSondage;
    tempsSondage.value=m.resteSondage;
    sondage.querySelectorAll('p').forEach((p,i)=>{p.textContent=m.sondage[i]});
  }
  const chef=m.players.find(p=>p.host)?.name;txt('#places',!m.players.length?'2 à 6 joueurs, sans application':(m.players.length<6?`${m.players.length} sur 6 joueurs.`:'Plateau complet !')+(chef?` ${chef} lance la partie.`:''));
  if(av?.paused!==m.paused){$('#pause').hidden=!m.paused;son.baisser(m.paused);if(m.paused)say(dire('pause'))}
  outils();
  if(av&&cle(av)===cle(m)){if(mode===modeDe(m))synchro();return}
  const moi=++scenes,chg=!av||m.phase==='vote'||modeDe(m)!==mode||(av.phase==='lobby')!==(m.phase==='lobby');avant=av?.phase??null;vu={vote:avant==='vote',constat:avant==='constat',podium:avant==='podium'};
  if(av&&chg){tv.className='shut';son.fx('rideau');if(!calm)await wait(430);if(moi!==scenes)return}
  if(S.v)D=S.v.type==='decennie'?D4:D3;if(!av||chg){mode=modeDe(S);synchro();decor(mode)}else synchro();
  if(!phase('attaque','lecture','question'))acteurs.forEach(soigner);
  ECRANS[S.phase]();synchro();if(!av||chg){oeil.set(...vue.p);mire.set(...vue.l)}tv.className=''}
const net=connecter({ouverture:()=>net.send({t:'tv'}),message:m=>m.t==='tv'&&recevoir(m),etat:ok=>$('#perdu').hidden=ok});

// ─── Boutons de la télé : son, et de quoi essayer le jeu sans invités ───
function outils(){const lib=phase('lobby','fin'),chef=S.players.some(p=>p.host);$('#robot').hidden=!lib||S.players.length>5;$('#essai').hidden=S.players.length>5;$('#lancer').hidden=!lib||!S.players.length;$('#passer').hidden=$('#arret').hidden=lib||chef;$('#outils').classList.toggle('calme',!lib);
  $('#activer').hidden=son.actif;for(const[k,i]of[['musique','#musique'],['fx','#bruits']])$(i).setAttribute('aria-pressed',son.on[k])}
$('#robot').onclick=()=>net.send({t:'robot'});$('#lancer').onclick=()=>net.send({t:'start'});$('#arret').onclick=()=>net.send({t:'stop'});$('#passer').onclick=()=>net.send({t:'skip'});
let fen=0;$('#essai').onclick=()=>window.open('/?test='+Date.now(),'_blank',`width=410,height=800,left=${40+fen*60},top=${40+fen++%6*30}`);
$('#musique').onclick=()=>{son.bascule('musique');outils()};$('#bruits').onclick=()=>{son.bascule('fx');outils()};
const reveil=()=>{son.activer();if(S)outils()};addEventListener('pointerdown',reveil);addEventListener('keydown',reveil);
let souris;addEventListener('pointermove',()=>{document.body.classList.add('souris');clearTimeout(souris);souris=setTimeout(()=>document.body.classList.remove('souris'),2500)});
$('#plein').onclick=()=>document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen?.();
document.addEventListener('fullscreenchange',()=>$('#plein').hidden=!!document.fullscreenElement);
addEventListener('keydown',e=>{if(e.metaKey||e.ctrlKey||e.altKey)return;const b={f:'#plein',m:'#musique',b:'#bruits'}[e.key.toLowerCase()];if(b)$(b).click()});

// ─── Animation ───
const clock=new THREE.Clock(),pv=V(),but=V(),vise=V();let t=0;
const ecran=(e,x,y,z,min=0)=>{pv.set(x,y,z).project(cam);e.style.left=Math.max(min,(pv.x+1)/2*tv.clientWidth)+'px';e.style.top=(1-pv.y)/2*tv.clientHeight+'px'};
function bouge(a,dt){const m=a.mv;if(!m){if(a.but)a.pos.lerp(a.but,Math.min(1,dt*6));return}const fini=()=>{a.mv=null;m.fini?.()};
  if(m.t==='cours'){const dx=m.x-a.pos.x,dz=m.z-a.pos.z,d=Math.hypot(dx,dz),pas=dt*11.5;if(d<=pas){a.pos.x=m.x;a.pos.z=m.z;a.h.root.rotation.y=0;fini()}else{a.pos.x+=dx/d*pas;a.pos.z+=dz/d*pas;a.h.root.rotation.y=Math.atan2(dx,dz)}}
  if(m.t==='saut'){m.k=Math.min(1,m.k+dt/m.dur);a.pos.lerpVectors(m.de,m.to,m.k);a.pos.y+=Math.sin(m.k*Math.PI)*m.arc;if(m.k===1)fini()}
  if(m.t==='chute'){m.v+=dt*42;a.pos.y-=m.v*dt;if(a.pos.y<=m.to.y){if(m.v>5&&!m.reb){m.reb=1;m.v=-m.v*.28;a.pos.y=m.to.y+.01}else{a.pos.copy(m.to);fini()}}}}
function loop(){const reel=clock.getDelta(),dt=Math.min(.05,reel);t+=dt;const now=performance.now();if(!S){P.rendu(t,dt,reel);return requestAnimationFrame(loop)}
  if(phase('resultat') && $('#quiz').classList.contains('resultat'))avancerCorrection();
  if(S.sondage)tempsSondage.value=Math.max(0,finSondage-now);
  for(const a of acteurs.values()){if(!a.pos)continue;bouge(a,dt);a.g.position.set(a.pos.x,0,a.pos.z);a.h.root.position.copy(a.pos);a.h.root.scale.setScalar(a.ech);
    if(mode==='podium'&&a.r!==undefined&&!a.mv&&a.r<3){a.pos.set(ES.B[a.r].x,Math.max(-9,ES.sommet(a.r)),-.5);a.h.root.position.copy(a.pos)}
    if(a.spirale){const k=(now-a.spirale)/1250;a.h.root.rotation.y=k<1?(1-(1-k)**2)*Math.PI*6:0;if(k>=1)a.spirale=0}
    if(!a.mv&&mode==='plateau')a.h.root.rotation.y=a.g.rotation.y=a.tourne;
    a.h.anim=a.mv?.t==='cours'&&a.p.online?'run':pose(a);
    if(a.vu!==a.p.score&&!phase('question')&&(!phase('resultat')||etapeCorrection==='points')){a.vu=Math.abs(a.p.score-a.vu)<6?a.p.score:a.vu+(a.p.score-a.vu)*Math.min(1,dt*3.5);plaque(a)}
    animate(a.h,t,dt);a.feu?.tick(t);if(a.sub.size){a.sub.forEach(e=>e.tick(t,dt));if(phase('question'))effets(a)}
    etiquette(a);if(!a.bulle.hidden)ecran(a.bulle,a.pos.x,a.pos.y+(a.tampon?1.35:a.bas?-.3:mode==='pyramide'?5:4.75)*a.ech,a.pos.z+(a.tampon?1.45:a.bas?.4:0))}
  for(let i=vols.length-1;i>=0;i--){const v=vols[i];v.k+=dt/.62;const k=Math.min(1,v.k);v.g.position.lerpVectors(v.a,v.b,k);v.g.position.y+=Math.sin(k*Math.PI)*3;v.g.rotation.set(t*7,t*9,0);v.g.scale.setScalar(Math.min(.8,k*6)*(mode==='pyramide'?.8:1));if(k===1){vols.splice(i,1);v.arrive()}}
  if(mode==='podium'){ES.rendu(dt);const w=S.players.find(p=>p.rank===1),a=w&&act(w.id);if(ES.cour.visible&&a?.pos){ES.cour.t=Math.min(1,(ES.cour.t??1)+dt/.75);const k=ES.cour.t,b=k<.75?(1-(k/.75)**2)*7:Math.sin((k-.75)/.25*Math.PI)*.6;ES.cour.position.set(a.pos.x,a.pos.y+(a.h.b.position.y+5.1*(a.h.tall||1))*a.ech+b,a.pos.z);ES.cour.rotation.y=t*1.8}
    if($('#nuit').classList.contains('on')){const x=Math.sin(t*2.7)*5.2,y=4+Math.sin(t*1.9)*2;pv.set(x,y,0).project(cam);$('#nuit').style.setProperty('--x',(pv.x+1)*50+'%');$('#nuit').style.setProperty('--y',(1-pv.y)*50+'%')}}
  const f=Math.max(1,1.62/cam.aspect);vise.set(...vue.l);if(vue===VUES.gagnant){vise.y=ES.sommet(0)+3.1;but.set(0,vise.y+1.4,20)}else but.set(...vue.p).sub(vise).multiplyScalar(f).add(vise);const e=Math.min(1,dt*(mode==='podium'?2.6:4));oeil.lerp(but,e);mire.lerp(vise,e);cam.position.set(oeil.x+Math.sin(t*.4)*.25,oeil.y,oeil.z);cam.lookAt(mire);
  if(now>parole)host.anim=phase('podium')?'bravo':'idle';if(S.phase==='lobby'&&now>parole+9000)say(dire('attente'),Math.random()<.4);
  if(host.root.visible)animate(host,t,dt);const b=$('#bubble');if(!b.hidden){if(!host.root.visible)b.hidden=true;else{const sous=phase('question','resultat','defi','defiresultat','defiintro','podium'),salon=$('#salon'),bord=(salon.hidden?0:salon.offsetLeft+salon.offsetWidth)+10,w=b.offsetWidth;b.classList.toggle('sous',sous);
    ecran(b,host.root.position.x-.1,sous?-.35:6.3,host.root.position.z,bord+w/2);const max=tv.clientWidth-w/2-10;if(parseFloat(b.style.left)>max)b.style.left=max+'px';const x=(pv.x+1)/2*tv.clientWidth-(parseFloat(b.style.left)-w/2);b.style.setProperty('--q',Math.max(24,Math.min(w-40,x-8))+'px')}}
  P.emblem.rotation.z=Math.sin(t*.5)*.05;
  if(!S.paused){const r=reste();if(phase('question','defi')){const sel=phase('defi')?'#defi':'#quiz';$(sel+' .time b').textContent=Math.ceil(r/1000);$(sel+' .arc').style.strokeDashoffset=283*(1-r/S.dur);$(sel+' .time').classList.toggle('vite',r<5000);const s=Math.ceil(r/1000);if(s<seconde){seconde=s;if(s<=5&&s>0)son.fx('tic',{a:[5-s]});if(s===0)son.fx('gong')}}
    if(phase('vote','constat','pouvoir'))$('#jauge i').style.transform=`scaleX(${Math.min(1,r/S.dur)})`}
  if(mode==='portes')D.rendu(t,dt);if(mode==='pyramide')PY.rendu(t);
  P.rendu(t,dt,reel);requestAnimationFrame(loop)}
loop();
if(new URLSearchParams(location.search).has('test'))window.GM={get S(){return S},acteurs,son,get mode(){return mode},P};
