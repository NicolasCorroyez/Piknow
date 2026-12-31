// Noms, présentations et couleurs, communs à la télé et aux téléphones
export const PERSOS=[
{id:'pistache',nom:'Pistache',desc:'Cuisinier, goûte tout deux fois',c:['#35b558','#4cc56d','#1f8f41']},
{id:'zinzin',nom:'Mamie Zinzin',desc:'Sorcière, triche avec élégance',c:['#8a4bf0','#9b63f5','#6229c4']},
{id:'comete',nom:'Comète',desc:'Astronaute, souvent dans la lune',c:['#ff7a2f','#ff8f4d','#d65612']},
{id:'dusty',nom:'Dusty',desc:'Cow-boy, dégaine avant de réfléchir',c:['#2f8cff','#4d9dff','#1568d3']},
{id:'rita',nom:'Rita Riff',desc:'Rockeuse, joue tout trop fort',c:['#f0409a','#f55cab','#c41f76']},
{id:'palourde',nom:'Capitaine Palourde',desc:'Scaphandrier, touche souvent le fond',c:['#3450a8','#4663bd','#213a87']},
{id:'boulon',nom:'Professeur Boulon',desc:'Savant, a déjà tout fait sauter',c:['#e2453f','#ec5c56','#b72a25']},
{id:'marcel',nom:'Marcel',desc:'Yéti, a toujours un peu froid',c:['#12a3b4','#27b4c4','#087f8e']}];
export const CATS={'Cinéma':['cinema','#ff4f7b','#c2264f'],'Séries et télé':['tele','#16b3a6','#0b7d73'],'Musique':['musique','#a25cf5','#6f2fc2'],'Jeux vidéo':['jeux','#5b62e0','#383ea8'],'Sport':['sport','#ff8a1f','#c25a00'],
'Internet et tech':['tech','#2f8cff','#1761c2'],'Enfance':['enfance','#4cb84a','#2a8228'],'Tendances':['tendances','#e8409a','#a81f69'],
'90':['d90','#e8409a','#a81f69'],'2000':['d2000','#2f8cff','#1761c2'],'2010':['d2010','#ff8a1f','#c25a00'],'2020':['d2020','#16b3a6','#0b7d73']};
export const annees=d=>`Années ${d}`,nomPorte=(v,i)=>v.type==='decennie'?annees(v.cats[i]):v.cats[i],etoiles=n=>'★'.repeat(n||1);
export const POUV={gel:{nom:'Gel',desc:'Ses réponses sont prises dans la glace',c:['#4fb8f0','#1f7fb8']},gluant:{nom:'Gluant',desc:'De la gelée recouvre ses réponses',c:['#6cc42a','#3f8a10']},lettres:{nom:'Lettres mélangées',desc:'Ses réponses deviennent illisibles',c:['#ff4f7b','#c2264f']},
bombes:{nom:'Bombes',desc:'Toucher une bombe bloque ses réponses',c:['#6b5596','#3d2a5c']},grignoteurs:{nom:'Grignoteurs',desc:'De petites bêtes mangent ses lettres',c:['#c05cf0','#8430b3']},cadenas:{nom:'Cadenas',desc:'Chaque réponse est verrouillée',c:['#e0a000','#9c6c00']}};
export const cat=n=>CATS[n]||['perso','#d99a00','#956800'];
export const perso=id=>PERSOS.find(p=>p.id===id);
// Espace insécable devant ? ! : ; comme le veut l’usage français
export const fr=s=>String(s).replace(/ ([!?:;»])/g,'\u00a0$1').replace(/« /g,'«\u00a0');
export const nb=n=>n.toLocaleString('fr-FR');
// Connexion au serveur, qui se rétablit toute seule
export function connecter({ouverture,message,etat}){
  let ws,essai=0,stop=false,tm;
  const c={send:m=>{if(ws?.readyState===1){ws.send(JSON.stringify(m));return true}return false},stop(){stop=true}};
  const ouvre=()=>{clearTimeout(tm);if(stop||ws&&ws.readyState<2)return;const w=ws=new WebSocket(`ws://${location.host}/ws`);
    w.onopen=()=>{essai=0;etat(true);ouverture()};w.onmessage=e=>{if(w===ws)message(JSON.parse(e.data))};
    w.onclose=e=>{if(w!==ws)return;if(e.code===4001){stop=true;etat(false,true);return}etat(false);tm=setTimeout(ouvre,Math.min(3000,300*2**essai++))}};
  // Au réveil du téléphone, l’ancienne connexion est souvent morte : on en rouvre une sans attendre
  document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible'&&!stop){const v=ws;ws=null;v?.close();essai=0;ouvre()}});
  ouvre();return c}
