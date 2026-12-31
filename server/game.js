import {SONDAGES} from './sondages.js';
const DUREE_SONDAGE=20000;
// Règles du jeu. Le serveur décide de tout : ce fichier ne connaît ni le réseau ni l'affichage.
import {randomUUID} from 'node:crypto';
import {relever, decerner} from './prix.js';
export const CHARS=['pistache','zinzin','comete','dusty','rita','palourde','boulon','marcel'];
export const POUVOIRS=['gel','gluant','lettres','bombes','grignoteurs','cadenas'];
const questionTele = {
  id: 'apercu-amelie', cat: 'Cinéma', dec: '2000', niveau: 1,
  question: 'Dans Le Fabuleux Destin d’Amélie Poulain, l’héroïne travaille au Café des Deux Moulins et décide de changer en secret la vie des gens qui l’entourent. Dans quelle ville se déroule cette histoire ?',
  reponses: ['Marseille', 'Lyon', 'Paris', 'Bordeaux'], ok: 2
};
export const DUREES={intro:4000,vote:12000,constat:5000,constatCourt:2500,porte:5400,egalite:1800,pouvoir:14000,attaque:1600,parAttaque:1000,lecture:2500,question:20000,resultat:7000,
  defiintro:6000,defi:45000,defiresultat:8000,finaleintro:7500,fquestion:10000,fresultat:4800,podium:15000};
export const DECENNIES=['90','2000','2010','2020'];
export const FORMATS={courte:{manches:2,questions:3,defis:1},complete:{manches:3,questions:3,defis:2}};
export const REGLAGES={format:'complete',pouvoirs:'tous',defis:true,niveau:'normal',turbo:true,sans:[],volume:3};
// Difficulté visée (1 à 3) à chaque question : elle monte doucement, avec des respirations
const COURBES={courte:[[1,1,2],[2,2,3]],complete:[[1,1,2],[1,2,2],[2,2,3]]},EN_FINALE=[1,2,2,2,3],ENSUITE=[2,2,3];
export const MAX=6,SOMMET=10,PLAFOND=20,ZONE=SOMMET-5; // les 6 dernières marches : 2 malus automatiques par question
const propre=n=>[...String(n??'').normalize('NFC').replace(/[\p{C}<>]/gu,'').replace(/\s+/g,' ').trim()].slice(0,12).join('').trim();
const cle=n=>n.toLocaleLowerCase('fr');
const melange=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};
const VIDE=()=>({choice:null,gain:0,ok:null,t:0,avance:0,vote:null,main:null,elan:false,attaque:null,effets:[],defi:null});

const MARGE_RESEAU_MS=500;

export class Game{
  constructor({bank,defis,now=Date.now,dur=DUREES,onChange=()=>{}}){
    Object.assign(this,{bank,defis,now,dur:{observation:5000,placement:2000,...dur},onChange,phase:'lobby',players:new Map(),hostId:null,fin:null,reste:null,d:null,regl:{...REGLAGES}});this.zero()}
  zero(){Object.assign(this,{historique:[],derniers:[],precedent:null,prix:null,manche:0,num:0,n:0,q:null,v:null,dec:null,cats:[],attaques:[],defi:null,types:null,finale:false,fi:0,vainqueur:null});
    for(const p of this.players.values())Object.assign(p,VIDE(),{score:0,imposeFait:false,turbo:false,marche:1})}
  get paused(){return this.reste!==null}
  get enJeu(){return!['lobby','fin'].includes(this.phase)}
  get format(){return FORMATS[this.regl.format]}
  list(){return[...this.players.values()]}
  humains(){return this.list().filter(p=>!p.bot)}
  byToken(t){return t?this.list().find(p=>p.token===t):undefined}

  // ─── Joueurs ───
  join(name,char,{bot=null}={}){
    name=propre(name);
    if(!name)return{error:'Choisis un pseudo.',champ:'nom'};
    if(!CHARS.includes(char))return{error:'Choisis un personnage.',champ:'perso'};
    if(this.finale&&this.enJeu)return{error:'La finale est en cours. Réessaie dans un instant !',champ:'perso'};
    if(this.players.size>=MAX)return{error:`La partie est complète : ${MAX} joueurs maximum.`,champ:'plein'};
    if(this.list().some(p=>cle(p.name)===cle(name)))return{error:'Ce pseudo est déjà pris.',champ:'nom'};
    if(this.list().some(p=>p.char===char))return{error:'Ce personnage vient d’être pris.',champ:'perso'};
    const p={id:randomUUID().slice(0,8),token:randomUUID(),name,char,online:true,offAt:0,photo:null,photoV:0,score:0,imposeFait:false,turbo:false,marche:1,bot,...VIDE()};
    this.players.set(p.id,p);
    if(!bot&&this.phase==='lobby'&&this.debutSalon===null)this.debutSalon=this.now();
    if(!bot)this.hostId??=p.id;if(this.phase==='defi')p.defi=this.feuille();this.onChange();return{player:p}}
  setPhoto(id,buf){const p=this.players.get(id);if(p){p.photo=buf;p.photoV++;this.onChange()}}
  remove(id){if(!this.players.delete(id))return;if(this.phase==='lobby'&&!this.humains().length){this.debutSalon=null;this.tourSalon=0}if(this.hostId===id)this.pickHost();if(!this.players.size||this.enJeu&&!this.humains().length)this.lobby();else this.checkAll();this.onChange()}
  setOnline(id,on){const p=this.players.get(id);if(!p||p.online===on)return;p.online=on;p.offAt=on?0:this.now();
    if(this.enJeu&&!this.humains().some(x=>x.online)&&!this.paused){this.freeze();this.auto=true}
    else if(on&&this.auto){this.auto=false;this.thaw()}
    if(!on)this.checkAll();this.onChange()}
  pickHost(){const h=this.humains();this.hostId=(h.find(p=>p.online)||h[0])?.id??null}
  // by vaut « tele » quand on agit depuis la page de la télé
  chef(by){return by===this.hostId||by==='tele'}

  // ─── Commandes de l'hôte ───
  regler(by,r){if(!this.chef(by)||!r||typeof r!=='object')return;const g=this.regl;
    if([0,1,2,3,4].includes(r.volume))g.volume=r.volume;
    if(!this.enJeu){if(FORMATS[r.format])g.format=r.format;if(['tous','reduits','aucun'].includes(r.pouvoirs))g.pouvoirs=r.pouvoirs;if(typeof r.defis==='boolean')g.defis=r.defis;if(['doux','normal','corse'].includes(r.niveau))g.niveau=r.niveau;if(typeof r.turbo==='boolean')g.turbo=r.turbo;
      if(Array.isArray(r.sans)){const t=this.bank.categories(),s=t.filter(c=>r.sans.includes(c));if(t.length-s.length>=3)g.sans=s}}
    this.onChange()}
  start(by){if(!this.chef(by)||this.enJeu||!this.players.size)return;this.zero();this.types=melange(['relier','trier']);this.to('intro')}
  pause(by){if(this.chef(by)&&this.enJeu){this.auto=false;this.paused?this.thaw():this.freeze();this.onChange()}}
  skip(by){if(this.chef(by)&&this.enJeu){this.reste=null;this.next()}}
  stop(by){if(this.chef(by))this.lobby()}
  kick(by,id){if(this.chef(by)&&id!==by)this.remove(id)}
  lobby(){this.reste=null;this.zero();if(this.humains().length)this.debutSalon=this.now();this.to('lobby')}

  // ─── Actions des joueurs ───
  peut(id,phase,n){const p=this.players.get(id);return p&&this.phase===phase&&!this.paused&&n===this.n?p:null}
  voter(id,i,n){const p=this.peut(id,'vote',n);if(!p||!Number.isInteger(i)||i<0||i>=this.v.cats.length||p.vote===i)return;p.vote=i;this.checkAll();this.onChange()}
  // L’obligation : pendant qu’on constate les votes, une fois par partie, un joueur impose la porte qu’il a choisie.
  compte(){const c=this.v.cats.map((_,i)=>this.list().filter(p=>p.vote===i).length);return c}
  peutImposer(p){if(this.phase!=='constat'||p.vote===null||p.imposeFait||this.v.impose)return false;const c=this.compte();return c.some((x,i)=>i!==p.vote&&x>=c[p.vote])}
  imposer(id,n){const p=this.peut(id,'constat',n);if(!p||!this.peutImposer(p))return;p.imposeFait=true;this.v.impose={id,par:p.name,i:p.vote};this.next()}
  // k vaut null pour passer son tour
  attaquer(id,k,cible,n){const p=this.peut(id,'pouvoir',n);if(!p||p.attaque||!p.main)return;
    if(k===null)p.attaque={k:null};else{if(!p.main.includes(k)||cible===id||!this.players.has(cible))return;p.attaque={k,cible}}
    this.checkAll();this.onChange()}
  answer(id,i,n,elapsedMs){const p=this.peut(id,'question',n);if(!p||p.choice!==null||!Number.isInteger(i)||i<0||i>3)return;
    const recu=this.d+this.now()-this.fin;
    if(elapsedMs!==undefined&&(!Number.isInteger(elapsedMs)||elapsedMs<0||elapsedMs>this.d))return;
    if(recu>this.d+(elapsedMs===undefined?0:MARGE_RESEAU_MS))return;
    // Le téléphone peut compenser au maximum un aller-retour de 500 ms.
    p.t=Math.max(0,recu-MARGE_RESEAU_MS,Math.min(recu,elapsedMs??recu));
    const r=Math.max(0,1-p.t/this.d);
    p.choice=i;p.ok=i===this.q.ok;p.gain=p.ok&&!this.finale?Math.round((500+r*500)*(p.turbo?1.5:1)/5)*5:0;this.checkAll();this.onChange()}
  relier(id,g,d,n){const p=this.peut(id,'defi',n),f=p?.defi;if(!f||this.defi.type!=='relier'||f.fini||![g,d].every(x=>Number.isInteger(x)&&x>=0&&x<6)||g in f.faits||Object.values(f.faits).includes(d))return;
    const ok=this.defi.sol[g]===d;if(ok){f.faits[g]=d;f.bons++}this.compter(p,ok,{g,d})}
  trier(id,i,cote,n){const p=this.peut(id,'defi',n),f=p?.defi;if(!f||this.defi.type!=='trier'||f.fini||i!==f.i||![0,1].includes(cote))return;
    const ok=this.defi.sol[i]===cote;f.i++;if(ok)f.bons++;this.compter(p,ok,{i})}
  compter(p,ok,quoi){const f=p.defi;f.pts=ok?f.pts+100:Math.max(0,f.pts-50);f.coups++;f.dernier={...quoi,ok};f.fini=this.defi.type==='relier'?f.bons===6:f.i===12;this.checkAll();this.onChange()}
  feuille(){return{faits:{},i:0,bons:0,pts:0,coups:0,dernier:null,fini:false}}
  pret(p){return{question:p.choice!==null,vote:p.vote!==null,pouvoir:p.attaque!==null,defi:!!p.defi?.fini}[this.phase]??false}
  // Tout le monde a fini : on n'attend pas la fin du chrono
  checkAll(){if(!['question','vote','pouvoir','defi'].includes(this.phase)||this.paused)return;const on=this.list().filter(p=>p.online);
    if(on.length&&on.every(p=>this.pret(p)))this.fin=Math.min(this.fin??Infinity,this.now()+700)}
  freeze(){if(this.fin!==null&&!this.paused){this.reste=Math.max(0,this.fin-this.now());this.fin=null}}
  thaw(){if(this.paused){this.fin=this.now()+this.reste;this.reste=null}}

  // ─── Déroulé ───
  to(phase,d=this.dur[phase]){
    if(this.q?.id===questionTele.id && phase==='question')d=10000;
    this.phase=phase;this.reste=null;this.d=d??null;this.fin=d?this.now()+d:null;this.onChange()}
  next(){switch(this.phase){
    case'intro':return this.ouvrirManche();
    case'vote':this.to('constat');return this.duree(this.list().some(p=>p.online&&this.peutImposer(p))?this.dur.constat:this.dur.constatCourt);
    case'constat':return this.trancher();
    case'porte':return this.v.type==='decennie'?this.voteTheme():this.collectif()?this.to(this.num===this.format.questions?'observation':'lecture'):this.avecPouvoirs()?this.distribuer():this.to('lecture');
    case'pouvoir':return this.lancer();
    case'attaque':return this.poser();
    case'observation':return this.to('placement');
    case'placement':
    case'lecture':return this.to('question');
    case'question':return this.corriger();
    case'resultat':return this.finale?this.suiteFinale():this.num<this.format.questions?this.voteTheme():this.regl.defis&&this.manche<=this.format.defis?this.nouveauDefi():this.finManche();
    case'defiintro':return this.to('defi');
    case'defi':for(const p of this.list()){p.gain=p.defi?.pts??0;p.score+=p.gain}return this.to('defiresultat');
    case'defiresultat':return this.finManche();
    case'finaleintro':return this.questionFinale();
    case'podium':return this.to('fin')}}
  duree(d){this.d=d;this.fin=this.now()+d;this.onChange()}
  finManche(){this.defi=null;this.manche<this.format.manches?this.ouvrirManche():this.ouvrirFinale()}
  neuf(){this.n++;this.attaques=[];for(const p of this.list())Object.assign(p,VIDE())}
  // Chaque manche commence par le choix d’une décennie
  ouvrirManche(){this.historique=[];this.neuf();this.manche++;if(this.manche===2)this.geste=melange(['Moufle · Serre les doigts pour répondre.','Main opposée · Utilise ta main la moins habile.','Petit doigt · Réponds avec ton auriculaire.'])[0];this.num=0;this.q=null;this.dec=null;this.joues=[];this.coupDePouce();this.v={type:'decennie',cats:[...DECENNIES],gagnant:null,egalite:null,impose:null};this.to('vote')}
  voteTheme(){this.neuf();this.num++;this.q=null;this.v={type:'theme',cats:this.bank.proposer(this.dec,this.joues,this.regl.sans),gagnant:null,egalite:null,impose:null};this.to('vote')}
  trancher(){const v=this.v,c=this.compte(),max=Math.max(...c),ex=c.map((_,i)=>i).filter(i=>c[i]===max);
    if(v.impose)v.gagnant=v.impose.i;else{v.gagnant=ex[Math.random()*ex.length|0];v.egalite=ex.length>1?ex:null}
    const choix=v.cats[v.gagnant];if(v.type==='decennie')this.dec=choix;else{this.joues.push(choix);this.q=process.env.PIKNOW_TEST_TV==='1' && this.manche===1 && this.num===1
      ? {...questionTele} : this.bank.pick(this.dec,choix,this.niveau())}
    this.to('porte',this.dur.porte+(v.egalite?this.dur.egalite:0))}
  niveau(){const i=this.finale?this.fi:this.num,n=this.finale?EN_FINALE[i-1]??ENSUITE[i%3]:COURBES[this.regl.format][this.manche-1]?.[i-1]??2,k={doux:-1,normal:0,corse:1}[this.regl.niveau];return Math.max(1,Math.min(3,n+(i%2?k:0)))}
  // Le coup de pouce : à partir de la 2e manche, le dernier tiers du classement passe en turbo s’il est vraiment distancé
  coupDePouce(){const l=this.list(),tete=Math.max(...l.map(p=>p.score));for(const p of l)p.turbo=false;if(!this.regl.turbo||this.manche<2||l.length<2)return;
    [...l].sort((a,b)=>a.score-b.score).slice(0,Math.ceil(l.length/3)).forEach(p=>p.turbo=tete-p.score>=400)}
  enElan(p){return this.regl.turbo&&this.finale&&Math.max(...this.list().map(x=>x.marche))-p.marche>=3}

  // ─── Pouvoirs ───
  collectif(){return this.manche===2&&!this.finale&&this.regl.pouvoirs!=='aucun'}
  avecPouvoirs(){const r=this.regl.pouvoirs;if(r==='aucun'||this.players.size<2)return false;
    return this.finale?this.fi%3===2:r==='tous'||this.num===this.format.questions}
  distribuer(){for(const p of this.list()){p.main=melange(POUVOIRS).slice(0,p.turbo||this.enElan(p)?3:2);p.attaque=null;p.effets=[]}this.to('pouvoir')}
  lancer(){this.attaques=[];for(const p of melange(this.list())){const a=p.attaque,c=a?.k&&this.players.get(a.cible);if(c){c.effets.push({k:a.k,par:p.name});this.attaques.push({de:p.id,vers:c.id,k:a.k})}}
    if(this.attaques.length)this.to('attaque',this.dur.attaque+this.dur.parAttaque*this.attaques.length);else this.poser()}
  poser(){if(!this.finale)return this.to('lecture');
    if(this.regl.pouvoirs!=='aucun')for(const p of this.list())if(p.marche>=ZONE)for(let i=0;i<2;i++)p.effets.push({k:POUVOIRS[Math.random()*POUVOIRS.length|0],par:'la pyramide'});
    this.to('question',this.dur.fquestion)}

  corriger(){
    for(const p of this.list()){p.ok??=false;p.score+=p.gain}
    if(this.finale){for(const p of this.list())p.elan=this.enElan(p);const bons=this.list().filter(p=>p.ok).sort((a,b)=>a.t-b.t);bons.forEach((p,i)=>{p.avance=(i?1:2)+(p.elan?1:0);p.marche=Math.min(SOMMET,p.marche+p.avance)});
      this.vainqueur=bons.find(p=>p.marche>=SOMMET)?.id??null;return this.to('resultat',this.dur.fresultat)}
    this.historique.push(relever(this.list().filter(p=>p.online||p.choice!==null),this.q.ok,this.q.niveau));
    if(this.num===this.format.questions){
      this.prix=decerner(this.historique,this.list(),this.precedent,this.derniers);
      this.precedent=this.prix?.id??null;
      this.derniers=this.historique.at(-1).filter(q=>q.dernier).map(q=>q.id);
    }
    this.to('resultat')}

  nouveauDefi(){this.neuf();const type=this.types[(this.manche-1)%2];this.defi={type,...this.defis[type]()};for(const p of this.list())p.defi=this.feuille();this.to('defiintro')}

  // ─── Finale : une pyramide de 10 marches ───
  ouvrirFinale(){this.finale=true;for(const p of this.list())p.turbo=false;this.fi=0;this.neuf();const n=this.list().length;
    for(const p of this.list())p.marche=n<2?4:Math.round(4-3*(this.parScore(p)-1)/(n-1));this.to('finaleintro')}
  questionFinale(){this.neuf();this.fi++;this.q=this.bank.hasard(this.niveau(),this.cats,this.regl.sans);this.cats=[...this.cats,this.q.cat].slice(-4);
    if(this.avecPouvoirs())return this.distribuer();this.poser()}
  suiteFinale(){if(!this.vainqueur&&this.fi<PLAFOND)return this.questionFinale();const n=this.players.size;this.to('podium',this.dur.podium*(n>2?1:n===2?.8133:.62))}
  update(){
    if(this.phase==='lobby'&&this.debutSalon!==null){
      const tour=Math.floor((this.now()-this.debutSalon)/DUREE_SONDAGE);
      if(tour!==this.tourSalon){this.tourSalon=tour;this.onChange()}
    }
    const h=this.players.get(this.hostId);
    if(h&&!h.online&&this.now()-h.offAt>10000&&this.humains().some(p=>p.online)){this.pickHost();this.onChange()}
    const marge=this.phase==='question'&&this.list().some(p=>p.online&&p.choice===null)?MARGE_RESEAU_MS:0;
    if(this.fin!==null&&this.now()>=this.fin+marge)this.next()}

  // ─── Classement ───
  parScore(p){return 1+this.list().filter(x=>x.score>p.score).length}
  mieux(a,b){return a.id===this.vainqueur?-1:b.id===this.vainqueur?1:b.marche-a.marche||b.score-a.score}
  rank(p){return this.finale?1+this.list().filter(x=>x.id!==p.id&&this.mieux(x,p)<0).length:this.parScore(p)}

  // ─── Ce que voient la télé et les téléphones ───
  // La bonne réponse, les votes et les solutions ne sortent d'ici qu'au bon moment.
  question(){if(!this.n||['lobby','intro','podium','fin','defiintro','defi','defiresultat','finaleintro'].includes(this.phase))return null;const F=this.format,secret=['vote','constat','porte','pouvoir','attaque','observation','placement'].includes(this.phase);
    const q={n:this.n,manche:this.manche,manches:F.manches,num:this.num,total:F.questions,finale:this.finale,fi:this.fi,dec:this.finale?this.q?.dec:this.dec,cat:['vote','constat'].includes(this.phase)?null:this.q?.cat??null,niveau:this.q?.niveau??null};
    if(this.collectif()){q.aveugle=this.num===F.questions;q.consigne=q.aveugle?'À l’aveugle':this.geste}
    if(!secret)q.texte=this.q.question;if(['observation','placement','question','resultat'].includes(this.phase))q.reponses=this.q.reponses;if(this.phase==='resultat')q.ok=this.q.ok;return q}
  vueDefi(){const d=this.defi;if(!d)return null;const{sol,...v}=d;return{...v,n:this.n,...(this.phase==='defiresultat'&&{sol})}}
  base(){return{phase:this.phase,paused:this.paused,left:this.paused?this.reste:this.fin===null?null:Math.max(0,this.fin-this.now()),dur:this.d,q:this.question(),defi:this.vueDefi(),finale:this.finale,regl:this.regl,
    v:['vote','constat','porte'].includes(this.phase)?this.v:null}}
  montreGains(){return['resultat','defiresultat'].includes(this.phase)}
  tvView(){const b=this.base();if(b.q&&['observation','placement','question'].includes(this.phase))delete b.q.reponses; // la télé ne montre pas les réponses pendant qu’on joue
    return{t:'tv',...b,attaques:this.attaques,vainqueur:['podium','fin'].includes(this.phase)?this.vainqueur:null,
    players:this.list().map(p=>({id:p.id,name:p.name,char:p.char,score:p.score,online:p.online,photoV:p.photoV,host:p.id===this.hostId,bot:!!p.bot,pret:this.pret(p),rank:this.rank(p),marche:p.marche,effets:p.effets,
      turbo:this.finale?this.phase==='resultat'?p.elan:this.enElan(p):p.turbo,vote:['constat','porte'].includes(this.phase)?p.vote:null,...(this.phase==='defi'&&p.defi&&{bons:p.defi.bons,coups:p.defi.coups}),...(this.montreGains()&&{choice:p.choice,gain:p.gain,ok:p.ok,avance:p.avance})}))}}
  phoneView(p){const cache=this.phase==='podium',v={t:'phone',...this.base(),taken:this.list().map(x=>x.char),complet:this.players.size>=MAX};
    if(p){v.hote=this.hostId;v.me={id:p.id,name:p.name,char:p.char,score:p.score,photoV:p.photoV,host:p.id===this.hostId,choice:p.choice,vote:p.vote,impose:!p.imposeFait,peutImposer:this.peutImposer(p),turbo:this.finale?this.phase==='resultat'?p.elan:this.enElan(p):p.turbo,main:p.main,attaque:p.attaque,effets:p.effets,defi:p.defi,marche:p.marche,
        rank:cache?null:this.rank(p),...(this.montreGains()&&{gain:p.gain,ok:p.ok,avance:p.avance})};
      v.players=this.list().map(x=>({id:x.id,name:x.name,char:x.char,bot:x.bot,online:x.online,score:x.score,marche:x.marche,rank:cache?null:this.rank(x)}));
      if(v.me.host&&!this.enJeu)v.categories=this.bank.categories()}
    return v}
}
