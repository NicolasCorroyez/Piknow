// Des joueurs automatiques, pour essayer le jeu ou compléter une petite équipe.
import {CHARS} from './game.js';
const NOMS=['Bip','Zigzag','Boulette','Vroum','Pixel','Chouquette','Gadget','Biscotte','Rouage','Mirabelle','Tictac','Ficelle'];
export const NIVEAUX={facile:.35,moyen:.6,fort:.85};
const hasard=l=>l[Math.random()*l.length|0];
export function ajouter(game,niveau='moyen'){
  const pris=game.list(),noms=NOMS.filter(n=>!pris.some(p=>p.name===n)),chars=CHARS.filter(c=>!pris.some(p=>p.char===c));
  if(!noms.length||!chars.length)return{error:'Plus de place.'};
  return game.join(hasard(noms),hasard(chars),{bot:NIVEAUX[niveau]?niveau:'moyen'})}
const GESTES={
  vote(g,p){g.voter(p.id,Math.random()*g.v.cats.length|0,g.n)},
  // Un robot vise un peu plus souvent le premier
  pouvoir(g,p){const l=g.list().filter(x=>x.id!==p.id),tete=l.filter(x=>g.rank(x)===1);Math.random()<.12||!l.length?g.attaquer(p.id,null,null,g.n):g.attaquer(p.id,hasard(p.main),(Math.random()<.35&&tete.length?hasard(tete):hasard(l)).id,g.n)},
  question(g,p,sur){const ok=g.q.ok;g.answer(p.id,sur?ok:hasard([0,1,2,3].filter(i=>i!==ok)),g.n)},
  defi(g,p,sur){const d=g.defi,f=p.defi;if(d.type==='trier')return g.trier(p.id,f.i,sur?d.sol[f.i]:1-d.sol[f.i],g.n);
    const gauche=[0,1,2,3,4,5].filter(i=>!(i in f.faits)),pris=Object.values(f.faits),i=hasard(gauche),libres=[0,1,2,3,4,5].filter(x=>!pris.includes(x)&&x!==d.sol[i]);g.relier(p.id,i,sur||!libres.length?d.sol[i]:hasard(libres),g.n)}};
// Chaque robot choisit d'avance à quel moment du chrono il agira : la pause ne le perturbe donc pas.
export function jouer(game){
  const ph=game.phase;
  // De temps en temps, un robot impose sa porte
  if(ph==='constat'&&!game.paused){for(const p of game.list()){if(!p.bot)continue;const c='c'+game.n;if(p.envie?.c!==c)p.envie={c,a:Math.random()<.09?game.d*(.3+Math.random()*.4):-1};if(p.envie.a>0&&game.fin-game.now()<p.envie.a&&game.peutImposer(p)){game.imposer(p.id,game.n);break}}return}
 if(game.paused||!GESTES[ph])return;
  const reste=game.fin-game.now(),duree=game.d,cle=ph+game.n,defi=ph==='defi';
  const humains=game.list().filter(p=>!p.bot&&p.online),presse=!defi&&humains.length>0&&humains.every(p=>game.pret(p));
  for(const p of game.list()){
    if(!p.bot||game.phase!==ph)continue;
    if(p.plan?.cle!==cle)p.plan={cle,a:Math.max(duree*(.05+Math.random()*.1),duree*(defi?.93:ph==='question'?.25+Math.random()*.6:.35+Math.random()*.5)-(ph==='question'?p.effets.length*duree*.12:0))};
    if(presse)p.plan.a=Math.max(p.plan.a,reste-Math.random()*Math.min(1500,duree*.1));
    if(game.pret(p)||reste>p.plan.a)continue;
    const niv=NIVEAUX[p.bot];GESTES[ph](game,p,Math.random()<(defi?.5+niv/2:niv));
    if(defi)p.plan.a-=duree*(.05+Math.random()*.06)*(1.35-niv*.4)}}
