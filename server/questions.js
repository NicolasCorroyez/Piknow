// Charge questions/*.json, signale les erreurs sans planter, et évite de reposer une question déjà vue.
import {readdirSync,readFileSync,writeFileSync} from 'node:fs';
import {join} from 'node:path';
import {createHash} from 'node:crypto';
const melange=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};
export const DECENNIES=['90','2000','2010','2020'];
export function charger(dossier){
  const bank=[],erreurs=[];
  for(const f of readdirSync(dossier).filter(f=>f.endsWith('.json')).sort()){
    let d;try{d=JSON.parse(readFileSync(join(dossier,f),'utf8'))}catch(e){erreurs.push(`${f} : fichier illisible, vérifie les virgules et les guillemets (${e.message})`);continue}
    if(!d||!Array.isArray(d.questions)){erreurs.push(`${f} : il faut une liste "questions"`);continue}
    d.questions.forEach((q,i)=>{const ou=`${f}, question ${i+1}`,r=q?.reponses,cat=q?.theme??d.categorie,dec=q?.decennie??d.decennie??null;
      if(!q||typeof q.question!=='string'||!q.question.trim())return erreurs.push(`${ou} : le texte de la question manque`);
      if(typeof cat!=='string'||!cat.trim())return erreurs.push(`${ou} : le thème manque`);
      if(dec!==null&&!DECENNIES.includes(String(dec)))return erreurs.push(`${ou} : la décennie doit être 90, 2000, 2010 ou 2020`);
      if(!Array.isArray(r)||r.length!==4||r.some(x=>typeof x!=='string'||!x.trim()))return erreurs.push(`${ou} : il faut exactement 4 réponses`);
      if(new Set(r.map(x=>x.trim().toLowerCase())).size!==4)return erreurs.push(`${ou} : deux réponses sont identiques`);
      if(!Number.isInteger(q.bonne)||q.bonne<0||q.bonne>3)return erreurs.push(`${ou} : "bonne" doit valoir 0, 1, 2 ou 3`);
      bank.push({id:createHash('sha1').update(q.question).digest('hex').slice(0,12),cat,dec:dec===null?null:String(dec),question:q.question,reponses:r,bonne:q.bonne,niveau:[1,2,3].includes(q.niveau)?q.niveau:2})})}
  return{bank,erreurs}}
export class Bank{
  constructor(bank,memo){this.bank=bank;this.memo=memo;this.vues=new Set();
    if(memo)try{this.vues=new Set(JSON.parse(readFileSync(memo,'utf8')))}catch{}}
  categories(){return[...new Set(this.bank.map(q=>q.cat))]}
  // Une question sans décennie (perso.json) convient à toutes
  de(dec,cat){return this.bank.filter(q=>(q.dec===null||q.dec===dec)&&(!cat||q.cat===cat))}
  // 3 thèmes de la décennie, en évitant ceux déjà joués dans la manche
  proposer(dec,joues=[],sans=[]){const t=melange([...new Set(this.de(dec).map(q=>q.cat))]),libres=t.filter(c=>!sans.includes(c));return melange([...libres.filter(c=>!joues.includes(c)),...libres.filter(c=>joues.includes(c)),...t.filter(c=>sans.includes(c))].slice(0,3))}
  // La question non vue la plus proche de la difficulté voulue
  choisir(l,niveau){let r=l.filter(q=>!this.vues.has(q.id));if(!r.length){l.forEach(q=>this.vues.delete(q.id));r=l}
    const e=Math.min(...r.map(q=>Math.abs(q.niveau-niveau))),m=r.filter(q=>Math.abs(q.niveau-niveau)===e),q=m[Math.random()*m.length|0];
    this.vues.add(q.id);if(this.memo)try{writeFileSync(this.memo,JSON.stringify([...this.vues]))}catch{}
    const ordre=melange([0,1,2,3]);return{id:q.id,cat:q.cat,dec:q.dec,niveau:q.niveau,question:q.question,reponses:ordre.map(i=>q.reponses[i]),ok:ordre.indexOf(q.bonne)}}
  pick(dec,cat,niveau){return this.choisir(this.de(dec,cat),niveau)}
  // Pour la finale : toutes les décennies, en variant les thèmes
  hasard(niveau,recents=[],sans=[]){const l=this.bank.filter(q=>!sans.includes(q.cat)),t=melange([...new Set(l.map(q=>q.cat))].filter(c=>!recents.includes(c)))[0]??l[0].cat;return this.choisir(l.filter(q=>q.cat===t),niveau)}
}
// Défis tactiles : 6 paires à relier, 12 éléments à trier
export function chargerDefis(dossier){
  const erreurs=[],lire=(f,bon)=>{try{const l=JSON.parse(readFileSync(join(dossier,f),'utf8'));if(!Array.isArray(l))throw new Error('il faut une liste');return l.filter((d,i)=>{const e=bon(d);if(e)erreurs.push(`${f}, défi ${i+1} : ${e}`);return!e})}catch(e){erreurs.push(`${f} : ${e.message}`);return[]}};
  const unique=l=>new Set(l).size===l.length;
  const paires=lire('paires.json',d=>typeof d?.titre!=='string'?'le titre manque':!Array.isArray(d.paires)||d.paires.length<6||d.paires.some(p=>p?.length!==2)?'il faut au moins 6 paires':!unique(d.paires.map(p=>p[0]))||!unique(d.paires.map(p=>p[1]))?'un élément apparaît deux fois':null);
  const tris=lire('tris.json',d=>typeof d?.titre!=='string'?'le titre manque':d.cotes?.length!==2||!(d.gauche?.length>=6)||!(d.droite?.length>=6)?'il faut 2 côtés et au moins 6 éléments de chaque':!unique([...d.gauche,...d.droite])?'un élément apparaît deux fois':null);
  const tour=l=>{let r=[];return()=>{if(!r.length)r=melange(l);return r.pop()}},p=tour(paires),t=tour(tris);
  return{erreurs,paires,tris,ok:paires.length>0&&tris.length>0,
    relier(){const d=p(),l=melange(d.paires).slice(0,6),o=melange([0,1,2,3,4,5]);return{titre:d.titre,gauche:l.map(x=>x[0]),droite:o.map(i=>l[i][1]),sol:l.map((_,i)=>o.indexOf(i))}},
    trier(){const d=t(),l=melange([...melange(d.gauche).slice(0,6).map(x=>[x,0]),...melange(d.droite).slice(0,6).map(x=>[x,1])]);return{titre:d.titre,cotes:d.cotes,elements:l.map(x=>x[0]),sol:l.map(x=>x[1])}}}}
