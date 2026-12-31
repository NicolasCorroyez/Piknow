import test from 'node:test';
import assert from 'node:assert/strict';
import {Game,CHARS,POUVOIRS,FORMATS,SOMMET} from '../server/game.js';
import {ajouter,jouer} from '../server/robots.js';
import {charger,chargerDefis,Bank} from '../server/questions.js';
import {mkdtempSync,writeFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
const RACINE=new URL('..',import.meta.url).pathname;
const bank={categories:()=>['A','B','C','D','E'],proposer:()=>['A','B','C'],pick:(dec,cat,niveau)=>({cat,dec,niveau,question:'Q ?',reponses:['a','b','c','d'],ok:2}),hasard:niveau=>({cat:'A',dec:'90',niveau,question:'Q ?',reponses:['a','b','c','d'],ok:2})};
const defis={relier:()=>({titre:'R',gauche:[...'abcdef'],droite:[...'FEDCBA'],sol:[5,4,3,2,1,0]}),trier:()=>({titre:'T',cotes:['x','y'],elements:[...'abcdefghijkl'],sol:[0,1,0,1,0,1,0,1,0,1,0,1]})};
function partie(n,regl={}){let t=0;const g=new Game({bank,defis,now:()=>t}),av=ms=>{t+=ms;g.update()},j=[];for(let i=0;i<n;i++)j.push(g.join('J'+i,CHARS[i]).player);Object.assign(g.regl,regl);
  return{g,av,j,start(){g.start(j[0].id)},theme(){this.jusqua('vote');while(g.v.type!=='theme'){this.av(50)}},jusqua(p,f=()=>{}){for(let i=0;i<40000&&g.phase!==p;i++){f();av(50)}assert.equal(g.phase,p)}}}
const SANS={pouvoirs:'aucun'};

test('pseudo : nettoyé, 12 caractères, unique',()=>{const{g}=partie(0);assert.equal(g.join('  <b>Jean-Christophe Long','marcel').player.name,'bJean-Christ');assert.ok(g.join('BJEAN-CHRIST','rita').error);assert.ok(g.join('   ','rita').error)});
test('personnage unique, 6 joueurs maximum',()=>{const{g}=partie(5);assert.equal(g.join('X',CHARS[0]).champ,'perso');assert.ok(g.join('X',CHARS[6]).player);assert.equal(g.join('Y',CHARS[7]).champ,'plein')});
test('points : 1000 au plus, 500 au moins, 0 si raté ou absent',()=>{const{g,av,j,start,jusqua}=partie(4,SANS);start();jusqua('question');const n=g.n;g.answer(j[0].id,2,n);av(10000);g.answer(j[1].id,2,n);g.answer(j[2].id,0,n);g.answer(j[2].id,2,n);jusqua('resultat');assert.deepEqual(j.map(p=>p.score),[1000,750,0,0]);assert.equal(j[2].choice,0)});
test('réponse refusée hors phase ou pour une autre question',()=>{const{g,j,start,jusqua}=partie(2,SANS);start();jusqua('lecture');g.answer(j[0].id,2,g.n);assert.equal(j[0].choice,null);jusqua('question');g.answer(j[0].id,2,g.n+1);g.answer(j[0].id,9,g.n);assert.equal(j[0].choice,null)});
test('secrets : votes jusqu’au constat, bonne réponse jusqu’au résultat, et jamais les réponses sur la télé pendant la question',()=>{const x=partie(2),{g,j,start,jusqua}=x;start();
  x.theme();g.voter(j[1].id,2,g.n);assert.equal(g.tvView().players[1].vote,null);assert.equal(g.tvView().players[1].pret,true);assert.ok(!('vote'in g.phoneView(j[0]).players[1]));
  jusqua('constat');assert.equal(g.tvView().players[1].vote,2);
  for(const p of['pouvoir','lecture','question']){jusqua(p);if(p==='question')g.answer(j[1].id,2,g.n);const tv=g.tvView();assert.equal(tv.q.reponses,undefined);for(const v of[g.phoneView(j[0]),tv]){assert.equal(v.q.ok,undefined);for(const y of v.players)assert.ok(!('ok'in y)&&!('gain'in y)&&!('choice'in y))}}
  assert.equal(g.phoneView(j[0]).q.reponses.length,4);jusqua('resultat');assert.equal(g.phoneView(j[0]).q.ok,2);assert.equal(g.tvView().q.reponses.length,4)});
test('on n’attend pas la fin du chrono si tout le monde a fini',()=>{const{g,av,j,start,jusqua}=partie(2,SANS);start();jusqua('vote');g.voter(j[0].id,0,g.n);av(1000);assert.equal(g.phase,'vote');g.voter(j[1].id,1,g.n);av(800);assert.equal(g.phase,'constat');jusqua('question');g.answer(j[0].id,1,g.n);g.setOnline(j[1].id,false);av(800);assert.equal(g.phase,'resultat')});
test('pause : le temps s’arrête',()=>{const{g,av,j,start,jusqua}=partie(2,SANS);start();jusqua('question');av(5000);g.pause(j[1].id);assert.equal(g.paused,false);g.pause(j[0].id);av(60000);assert.equal(g.phase,'question');g.answer(j[0].id,2,g.n);assert.equal(j[0].choice,null);g.pause(j[0].id);assert.ok(Math.abs(g.phoneView(j[0]).left-15000)<100)});
test('tout le monde se déconnecte : pause, puis reprise au retour',()=>{const{g,av,j,start,jusqua}=partie(2,SANS);start();jusqua('question');j.forEach(p=>g.setOnline(p.id,false));assert.ok(g.paused);av(99999);assert.equal(g.phase,'question');g.setOnline(j[1].id,true);assert.equal(g.paused,false)});
test('l’hôte absent plus de 10 s est remplacé',()=>{const{g,av,j}=partie(2);g.setOnline(j[0].id,false);av(9000);assert.equal(g.hostId,j[0].id);av(1500);assert.equal(g.hostId,j[1].id)});

test('chaque manche : une décennie, puis 3 thèmes de cette décennie',()=>{const x=partie(3,SANS),{g,j,start,jusqua}=x;start();for(let m=1;m<=3;m++){jusqua('vote');assert.equal(g.v.type,'decennie');assert.deepEqual(g.v.cats,['90','2000','2010','2020']);assert.equal(g.manche,m);for(const p of j)g.voter(p.id,m,g.n);jusqua('porte');assert.equal(g.dec,['90','2000','2010','2020'][m]);for(let q=1;q<=3;q++){jusqua('vote');assert.equal(g.v.type,'theme');assert.equal(g.num,q);jusqua('question');assert.equal(g.q.dec,g.dec);jusqua('resultat')}}});
test('vote : la porte la plus demandée gagne, on peut changer d’avis',()=>{const x=partie(3),{g,j,start,jusqua}=x;start();x.theme();const n=g.n;g.voter(j[0].id,1,n);g.voter(j[1].id,2,n);g.voter(j[1].id,1,n);g.voter(j[2].id,3,n);assert.equal(j[2].vote,null);jusqua('porte');assert.equal(g.v.gagnant,1);assert.equal(g.v.egalite,null);assert.equal(g.q.cat,'B')});
test('égalité ou aucun vote : tirage au sort entre les ex æquo',()=>{const vus=new Set();for(let k=0;k<60;k++){const x=partie(2),{g,j,start,jusqua}=x;start();x.theme();g.voter(j[0].id,0,g.n);g.voter(j[1].id,2,g.n);jusqua('porte');assert.deepEqual(g.v.egalite,[0,2]);vus.add(g.v.gagnant)}assert.deepEqual([...vus].sort(),[0,2])});
test('obligation : seulement pendant le constat, une fois par partie, et elle l’emporte sur la majorité',()=>{const x=partie(4),{g,j,start,jusqua}=x;start();x.theme();const n=g.n;for(const i of[0,1])g.voter(j[i].id,0,n);g.voter(j[2].id,1,n);
  g.imposer(j[2].id,n);assert.equal(g.v.impose,null);assert.equal(j[2].imposeFait,false);jusqua('constat');
  assert.equal(g.peutImposer(j[0]),false,'sa porte gagne déjà');g.imposer(j[0].id,n);g.imposer(j[3].id,n);assert.equal(g.phase,'constat','sans vote, on n’impose rien');assert.ok(g.phoneView(j[2]).me.peutImposer);
  g.imposer(j[2].id,n);assert.equal(g.phase,'porte');assert.equal(g.v.gagnant,1);assert.equal(g.v.egalite,null);assert.equal(g.v.impose.par,'J2');assert.equal(g.q.cat,'B');assert.equal(j[0].imposeFait,false);
  jusqua('vote');const m=g.n;g.voter(j[0].id,0,m);g.voter(j[1].id,0,m);g.voter(j[2].id,1,m);jusqua('constat');assert.equal(g.peutImposer(j[2]),false);g.imposer(j[2].id,m);assert.equal(g.phase,'constat');jusqua('porte');assert.equal(g.v.gagnant,0)});
test('obligation : marche aussi pour la décennie et pour trancher une égalité',()=>{const x=partie(2),{g,j,start,jusqua}=x;start();jusqua('vote');g.voter(j[0].id,0,g.n);g.voter(j[1].id,3,g.n);jusqua('constat');g.imposer(j[1].id,g.n);assert.equal(g.dec,'2020')});
test('constat plus court quand personne ne peut imposer',()=>{const x=partie(2),{g,j,start,jusqua}=x;start();jusqua('vote');j.forEach(p=>g.voter(p.id,1,g.n));jusqua('constat');assert.equal(g.d,g.dur.constatCourt)});
test('coup de pouce : turbo pour les derniers vraiment distancés, points × 1,5 et 3 pouvoirs',()=>{const x=partie(6),{g,j,start,jusqua}=x;start();jusqua('defi');assert.ok(j.every(p=>!p.turbo));[5000,4000,3000,2500,1000,4900].forEach((v,i)=>j[i].score=v);jusqua('vote');assert.deepEqual(j.map(p=>p.turbo),[false,false,false,true,true,false]);assert.equal(g.tvView().players[4].turbo,true);
  jusqua('pouvoir');assert.equal(j[4].main.length,3);assert.equal(j[0].main.length,2);jusqua('question');g.answer(j[4].id,2,g.n);g.answer(j[0].id,2,g.n);assert.equal(j[4].gain,1500);assert.equal(j[0].gain,1000);
  const y=partie(3);y.start();y.jusqua('defi');[1000,900,800].forEach((v,i)=>y.j[i].score=v);y.jusqua('vote');assert.ok(y.j.every(p=>!p.turbo),'écart trop faible');const z=partie(2,{turbo:false});z.start();z.jusqua('defi');z.j[0].score=9000;z.jusqua('vote');assert.ok(z.j.every(p=>!p.turbo))});
test('élan en finale : une marche de plus à partir de 3 marches de retard',()=>{const{g,av,j,start,jusqua}=partie(3,{format:'courte',...SANS});start();jusqua('finaleintro');j.forEach(p=>assert.equal(p.turbo,false));[7,4,5].forEach((m,i)=>j[i].marche=m);jusqua('question');for(const p of j){g.answer(p.id,2,g.n);av(20)}jusqua('resultat');assert.deepEqual(j.map(p=>p.marche),[9,6,6]);assert.deepEqual(j.map(p=>p.elan),[false,true,false])});
test('difficulté : monte doucement au fil de la partie, et suit le réglage',()=>{const niv=r=>{const x=partie(2,{...SANS,...r}),l=[];let v='';x.start();x.jusqua('finaleintro',()=>{const k=x.g.phase+x.g.n;if(k!==v&&x.g.phase==='question')l.push(x.g.q.niveau);v=k});return l};assert.deepEqual(niv({}),[1,1,2,1,2,2,2,2,3]);assert.deepEqual(niv({format:'courte'}),[1,1,2,2,2,3]);const m=l=>l.reduce((a,b)=>a+b)/l.length;assert.ok(m(niv({niveau:'doux'}))<m(niv({}))&&m(niv({}))<m(niv({niveau:'corse'})))});

test('pouvoirs : 2 au choix, une cible, cumul, pas sur soi-même',()=>{const{g,av,j,start,jusqua}=partie(3);start();jusqua('pouvoir');const n=g.n;for(const p of j){assert.equal(new Set(p.main).size,2);assert.ok(p.main.every(k=>POUVOIRS.includes(k)))}
  g.attaquer(j[0].id,j[0].main[0],j[0].id,n);g.attaquer(j[0].id,POUVOIRS.find(k=>!j[0].main.includes(k)),j[2].id,n);g.attaquer(j[0].id,j[0].main[0],'zzz',n);assert.equal(j[0].attaque,null);
  g.attaquer(j[0].id,j[0].main[0],j[2].id,n);g.attaquer(j[0].id,j[0].main[1],j[1].id,n);g.attaquer(j[1].id,j[1].main[1],j[2].id,n);assert.equal(j[2].effets.length,0);g.attaquer(j[2].id,null,null,n);av(800);assert.equal(g.phase,'attaque');assert.equal(g.attaques.length,2);assert.equal(j[2].effets.length,2);
  jusqua('question');assert.equal(g.phoneView(j[2]).me.effets.length,2);jusqua('vote');assert.equal(j[2].effets.length,0)});
test('pouvoirs : personne n’attaque, réglage réduit ou aucun, joueur seul',()=>{const a=partie(2);a.start();a.jusqua('pouvoir');a.j.forEach(p=>a.g.attaquer(p.id,null,null,a.g.n));a.av(800);assert.equal(a.g.phase,'lecture');
  const compte=(n,r)=>{const x=partie(n,r);let c=0,v='';x.start();x.jusqua('defi',()=>{if(x.g.phase!==v){v=x.g.phase;if(v==='pouvoir')c++}});return c};assert.equal(compte(2,{}),3);assert.equal(compte(2,{pouvoirs:'reduits'}),1);assert.equal(compte(2,SANS),0);assert.equal(compte(1,{}),0)});

test('défi relier : 100 par paire, moins 50 par erreur, jamais sous 0',()=>{const{g,j,start,jusqua,av}=partie(2,SANS);start();g.types=['relier','trier'];jusqua('defi');const n=g.n,p=j[0];assert.equal(g.phoneView(p).defi.sol,undefined);
  g.relier(p.id,0,0,n);assert.equal(p.defi.pts,0);g.relier(p.id,0,5,n);assert.equal(p.defi.pts,100);g.relier(p.id,0,4,n);g.relier(p.id,1,5,n);assert.equal(p.defi.coups,2);g.relier(p.id,1,3,n);assert.equal(p.defi.pts,50);for(let i=1;i<6;i++)g.relier(p.id,i,5-i,n);assert.ok(p.defi.fini);assert.equal(p.defi.pts,550);jusqua('defiresultat');assert.equal(p.score,550);assert.equal(j[1].score,0);assert.ok(g.phoneView(p).defi.sol)});
test('défi trier : dans l’ordre, un seul essai',()=>{const{g,j,start,jusqua}=partie(2,SANS);start();g.types=['trier','relier'];jusqua('defi');const n=g.n,p=j[0];g.trier(p.id,1,1,n);assert.equal(p.defi.i,0);for(let i=0;i<12;i++)g.trier(p.id,i,i===3?0:i%2,n);assert.ok(p.defi.fini);assert.equal(p.defi.pts,1050);assert.equal(p.defi.bons,11)});

function deroule(r,n=3){const x=partie(n,r),l=[];let v='';x.start();x.jusqua('fin',()=>{const c=x.g.phase+x.g.n;if(c!==v){v=c;l.push(x.g.phase)}if(x.g.phase==='question')x.g.answer(x.j[0].id,2,x.g.n)});return{l,...x}}
test('déroulé des parties courte et complète',()=>{const nb=(l,p)=>l.filter(x=>x===p).length;let{l}=deroule({format:'complete'});assert.equal(nb(l,'vote'),12);assert.equal(nb(l,'defi'),2);assert.equal(nb(l,'finaleintro'),1);assert.equal(nb(l,'podium'),1);assert.ok(l.indexOf('defi')>0);
  ({l}=deroule({format:'courte'}));assert.equal(nb(l,'vote'),8);assert.equal(nb(l,'defi'),1);({l}=deroule({format:'courte',defis:false}));assert.equal(nb(l,'defi'),0);assert.equal(FORMATS.courte.manches,2)});
test('finale : marches de départ selon le score, +2 au plus rapide, +1 aux autres',()=>{const{g,av,j,start,jusqua}=partie(4,{format:'courte',...SANS});start();jusqua('defiresultat');[900,300,600,0].forEach((s,i)=>j[i].score=s);g.manche=2;jusqua('finaleintro');assert.deepEqual(j.map(p=>p.marche),[4,2,3,1]);jusqua('question');const n=g.n;g.answer(j[3].id,2,n);av(100);g.answer(j[0].id,2,n);g.answer(j[1].id,0,n);jusqua('resultat');assert.deepEqual(j.map(p=>p.marche),[5,2,3,4]);assert.deepEqual(j.map(p=>p.score),[900,300,600,0])});
test('finale : 2 malus automatiques sur les 6 dernières marches, en plus des attaques',()=>{const{g,j,start,jusqua}=partie(4,{format:'courte'});start();jusqua('finaleintro');[4,5,9,1].forEach((m,i)=>j[i].marche=m);jusqua('question');assert.deepEqual(j.map(p=>p.effets.length),[0,2,2,0]);assert.ok(j[1].effets.every(e=>POUVOIRS.includes(e.k)&&e.par==='la pyramide'));assert.equal(g.phoneView(j[2]).me.effets.length,2);
  [4,5,5,1].forEach((m,i)=>j[i].marche=m);jusqua('pouvoir');g.attaquer(j[0].id,j[0].main[0],j[1].id,g.n);jusqua('question');assert.equal(j[1].effets.length,3);assert.equal(j[2].effets.length,2);
  const x=partie(2,{format:'courte',...SANS});x.start();x.jusqua('finaleintro');x.j[0].marche=8;x.jusqua('question');assert.equal(x.j[0].effets.length,0)});
test('finale : premier au sommet, le plus rapide en cas d’arrivée simultanée',()=>{const{g,av,j,start,jusqua}=partie(3,{format:'courte',...SANS});start();jusqua('finaleintro');j[0].marche=j[1].marche=SOMMET-1;j[0].score=5000;jusqua('question');g.answer(j[1].id,2,g.n);av(50);g.answer(j[0].id,2,g.n);jusqua('podium');assert.equal(g.vainqueur,j[1].id);assert.equal(g.rank(j[1]),1);assert.equal(g.rank(j[0]),2);assert.equal(g.rank(j[2]),3);assert.equal(g.phoneView(j[0]).me.rank,null);jusqua('fin');assert.equal(g.phoneView(j[0]).me.rank,2)});
test('finale : s’arrête même si personne ne répond',()=>{const{g,start,jusqua}=partie(2,{format:'courte',...SANS});start();jusqua('fin');assert.equal(g.vainqueur,null);assert.equal(g.fi,20)});
test('revanche : tout repart de zéro, les réglages restent',()=>{const{g,j}=deroule({format:'courte'});assert.ok(j[0].score>0);g.start(j[0].id);assert.ok(j.every(p=>p.score===0&&p.marche===1&&!p.imposeFait));assert.equal(g.finale,false);assert.equal(g.regl.format,'courte')});

test('réglages : seulement l’hôte, valeurs vérifiées, 3 catégories au minimum',()=>{const{g,j,start}=partie(2);g.regler(j[1].id,{format:'courte'});assert.equal(g.regl.format,'complete');g.regler(j[0].id,{format:'courte',pouvoirs:'x',volume:9,niveau:'doux',sans:['A','B','Z']});assert.deepEqual([g.regl.format,g.regl.pouvoirs,g.regl.volume,g.regl.niveau,g.regl.sans],['courte','tous',3,'doux',['A','B']]);g.regler(j[0].id,{sans:['A','B','C']});assert.deepEqual(g.regl.sans,['A','B']);start();g.regler(j[0].id,{format:'complete',volume:0});assert.deepEqual([g.regl.format,g.regl.volume],['courte',0])});
test('robots : jouent une partie entière, ne deviennent jamais hôte',()=>{let t=0;const g=new Game({bank,defis,now:()=>t}),h=g.join('Moi','marcel').player;for(let i=0;i<9;i++)ajouter(g,'fort');assert.equal(g.players.size,6);g.start(h.id);let bons=0,n=0,att=0,df=0,v='';for(let i=0;i<60000&&g.phase!=='fin';i++){t+=50;jouer(g);g.update();const c=g.phase+g.n;if(c===v)continue;v=c;if(g.phase==='attaque')att+=g.attaques.length;const r=g.list().filter(p=>p.bot);if(g.phase==='resultat'&&!g.finale){n+=5;assert.ok(r.every(p=>p.choice!==null));bons+=r.filter(p=>p.ok).length}if(g.phase==='defiresultat'){df++;assert.ok(r.every(p=>p.defi.bons>=4),JSON.stringify(r.map(p=>p.defi.bons)))}}
  assert.equal(g.phase,'fin');assert.ok(g.vainqueur);assert.equal(df,2);assert.ok(att>20);assert.ok(bons/n>.65,bons+'/'+n);assert.equal(g.hostId,h.id);g.remove(h.id);assert.equal(g.hostId,null);g.start('tele');assert.equal(g.phase,'intro')});

test('questions : les erreurs sont signalées sans planter',()=>{const d=mkdtempSync(join(tmpdir(),'gm-'));writeFileSync(join(d,'a.json'),'{oups');writeFileSync(join(d,'b.json'),JSON.stringify({categorie:'B',decennie:'90',questions:[{question:'ok ?',reponses:['1','2','3','4'],bonne:3},{question:'x',reponses:['1','2'],bonne:0},{question:'x',reponses:['1','1','2','3'],bonne:0},{question:'x',reponses:['1','2','3','4'],bonne:4}]}));const r=charger(d);assert.equal(r.bank.length,1);assert.equal(r.erreurs.length,4);
  writeFileSync(join(d,'paires.json'),JSON.stringify([{titre:'x',paires:[['a','b']]}]));const e=chargerDefis(d);assert.equal(e.erreurs.length,2);assert.equal(e.ok,false)});
test('questions fournies : 4 décennies, 8 thèmes, 3 niveaux partout, sans répétition',()=>{const{bank,erreurs}=charger(join(RACINE,'questions'));assert.deepEqual(erreurs,[]);assert.ok(bank.length>=288);assert.equal(new Set(bank.map(q=>q.question)).size,bank.length);const b=new Bank(bank),vus=new Set();
  for(const c of b.categories())assert.ok(!/histoire|géographie|science/i.test(c));
  for(const d of['90','2000','2010','2020']){const t=[...new Set(b.de(d).map(q=>q.cat))];assert.ok(t.length>=8);for(const c of t){const l=b.de(d,c);for(const n of[1,2,3])assert.ok(l.some(q=>q.niveau===n),d+c+n);assert.equal(b.pick(d,c,3).niveau,3);assert.equal(b.pick(d,c,1).niveau,1)}}
  const e=new Bank(bank);for(const _ of e.de('90','Musique')){const q=e.pick('90','Musique',2),o=bank.find(x=>x.id===q.id);assert.equal(q.reponses[q.ok],o.reponses[o.bonne]);assert.equal(o.dec,'90');assert.ok(!vus.has(q.id));vus.add(q.id)}
  for(let i=0;i<50;i++){const l=b.proposer('2010',['Sport','Musique'],['Cinéma']);assert.equal(new Set(l).size,3);assert.ok(!l.some(c=>['Sport','Musique','Cinéma'].includes(c)))}const f=b.hasard(2,['Sport']);assert.notEqual(f.cat,'Sport')});
test('perso.json : sans décennie, ses questions sont proposées partout',()=>{const d=mkdtempSync(join(tmpdir(),'gm-'));writeFileSync(join(d,'p.json'),JSON.stringify({categorie:'Entre nous',questions:[{question:'Qui ?',reponses:['a','b','c','d'],bonne:1}]}));writeFileSync(join(d,'x.json'),JSON.stringify({decennie:'1990',questions:[{theme:'T',question:'?',reponses:['a','b','c','d'],bonne:1}]}));const r=charger(d);assert.equal(r.erreurs.length,1);const b=new Bank(r.bank);for(const x of['90','2020'])assert.equal(b.pick(x,'Entre nous',1).question,'Qui ?')});
test('défis fournis : valides et solutions justes',()=>{const d=chargerDefis(join(RACINE,'defis'));assert.deepEqual(d.erreurs,[]);for(let i=0;i<40;i++){const r=d.relier(),o=d.paires.find(x=>x.titre===r.titre);r.gauche.forEach((g,k)=>assert.equal(r.droite[r.sol[k]],o.paires.find(p=>p[0]===g)[1]));const t=d.trier(),u=d.tris.find(x=>x.titre===t.titre);assert.equal(t.elements.length,12);t.elements.forEach((e,k)=>assert.ok([u.gauche,u.droite][t.sol[k]].includes(e)))}});

test('manche collective puis question à l’aveugle synchronisée',()=>{
  const {g,j,start,jusqua,av}=partie(2,{format:'courte'});
  start();
  jusqua('observation');
  assert.equal(g.manche,2);
  assert.equal(g.num,3);
  const cases=g.phoneView(j[0]).q.reponses;
  assert.equal(cases.length,4);
  for(const [phase,duree] of [['observation',5000],['placement',2000]]){
    assert.equal(g.phase,phase);
    assert.deepEqual(g.phoneView(j[1]).q.reponses,cases);
    assert.equal(g.phoneView(j[0]).q.texte,undefined);
    assert.equal(g.tvView().q.texte,undefined);
    assert.equal(g.tvView().q.reponses,undefined);
    g.answer(j[0].id,2,g.n);
    assert.equal(j[0].choice,null);
    av(duree);
  }
  assert.equal(g.phase,'question');
  assert.equal(g.tvView().q.texte,'Q ?');
  assert.deepEqual(g.phoneView(j[0]).q.reponses,cases);
  g.answer(j[0].id,2,g.n);
  assert.equal(j[0].gain,1000);
});
