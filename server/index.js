import http from 'node:http';
import os from 'node:os';
import {readFile} from 'node:fs/promises';
import {spawn} from 'node:child_process';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {join} from 'node:path';
import {WebSocketServer} from 'ws';
import QR from 'qrcode';
import {Game,DUREES} from './game.js';
import {charger,chargerDefis,Bank} from './questions.js';
import {ajouter,jouer,NIVEAUX} from './robots.js';
const RACINE=fileURLToPath(new URL('..',import.meta.url));
const TYPES={html:'text/html; charset=utf-8',js:'text/javascript; charset=utf-8',css:'text/css; charset=utf-8',png:'image/png',woff2:'font/woff2',mp3:'audio/mpeg',json:'application/json'};

// Adresse du Mac sur le Wi-Fi (on évite les VPN et les réseaux virtuels)
export function adresses(){
  const l=[];for(const[nom,a]of Object.entries(os.networkInterfaces()))for(const x of a||[])if(x.family==='IPv4'&&!x.internal&&!x.address.startsWith('169.254'))l.push({nom,ip:x.address});
  const note=x=>(/^(en|eth|wl)/.test(x.nom)?0:/^(utun|bridge|docker|veth|vmnet|tun|tap)/.test(x.nom)?20:10)+(/^(192\.168|10\.|172\.(1[6-9]|2\d|3[01]))/.test(x.ip)?0:5);
  return l.sort((a,b)=>note(a)-note(b)).map(x=>x.ip)}

export async function demarrer({port=3000,dur=DUREES,memo=join(RACINE,'.questions-vues.json'),ip=process.env.IP}={}){
  const{bank,erreurs}=charger(join(RACINE,'questions'));
  if(!bank.length)throw new Error('Aucune question valide dans le dossier questions/.\n'+erreurs.join('\n'));
  const defis=chargerDefis(join(RACINE,'defis'));erreurs.push(...defis.erreurs);
  const tvs=new Set(),phones=new Map(); // ws → id du joueur, ou null avant l'inscription
  let sale=false,lien,qr;
  const game=new Game({bank:new Bank(bank,memo),defis,dur,onChange(){if(!sale){sale=true;setImmediate(diffuser)}}});
  const envoie=(ws,m)=>ws.readyState===1&&ws.send(JSON.stringify(m));
  const voirTv=ws=>envoie(ws,{...game.tvView(),lien,qr}),voir=ws=>envoie(ws,game.phoneView(game.players.get(phones.get(ws))));
  function diffuser(){sale=false;tvs.forEach(voirTv);for(const ws of phones.keys())voir(ws)}

  const srv=http.createServer(async(req,res)=>{
    const chemin=new URL(req.url,'http://x').pathname;
    const fin=(c,type,corps,cache='no-cache')=>{res.writeHead(c,{'Content-Type':type,'Cache-Control':cache,'X-Content-Type-Options':'nosniff'});res.end(corps)};
    const photo=/^\/photo\/([\w-]+)$/.exec(chemin);
    if(photo){const p=game.players.get(photo[1]);return p?.photo?fin(200,'image/jpeg',p.photo,'no-store'):fin(404,'text/plain','')}
    const nom=chemin==='/'?'phone.html':chemin==='/tv'?'tv.html':chemin.slice(1);
    if(!/^((img|sons)\/)?[a-z0-9-]+\.(html|js|css|png|woff2|mp3|json)$/.test(nom))return fin(404,'text/plain; charset=utf-8','Page introuvable');
    try{fin(200,TYPES[nom.split('.').pop()],await readFile(join(RACINE,'dist',nom)))}catch{fin(404,'text/plain; charset=utf-8','Page introuvable')}});

  const wss=new WebSocketServer({server:srv,path:'/ws',maxPayload:1_500_000,verifyClient:({req,origin})=>{try{return!origin||new URL(origin).host===req.headers.host}catch{return false}}});
  wss.on('error',()=>{});
  wss.on('connection',ws=>{
    ws.vivant=true;ws.on('pong',()=>ws.vivant=true);ws.on('error',()=>{});
    const moi=()=>game.players.get(phones.get(ws));
    ws.on('message',brut=>{
      let m;try{m=JSON.parse(brut)}catch{return}
      if(!m||typeof m!=='object')return;
      const p=moi(),tele=tvs.has(ws),chef=p?.id===game.hostId&&p||tele,par=tele?'tele':p?.id;
      switch(m.t){
        case'tv':tvs.add(ws);voirTv(ws);break;
        case'hello':{const j=game.byToken(m.token);if(j){for(const[w,id]of phones)if(id===j.id&&w!==ws){phones.delete(w);w.close(4001,'remplacé')}phones.set(ws,j.id);game.setOnline(j.id,true)}else phones.set(ws,null);
          if(m.token&&!j)envoie(ws,{t:'oublie'});voir(ws);break}
        case'join':{if(!phones.has(ws)||p)break;const r=game.join(m.name,m.char);if(r.error)envoie(ws,{t:'erreur',texte:r.error,champ:r.champ});else{phones.set(ws,r.player.id);envoie(ws,{t:'token',token:r.player.token});voir(ws)}break}
        case'photo':{if(!p||typeof m.data!=='string')break;const b=Buffer.from(m.data.replace(/^data:image\/jpeg;base64,/,''),'base64');
          if(b.length>1000&&b[0]===0xff&&b[1]===0xd8&&b[2]===0xff)game.setPhoto(p.id,b);else envoie(ws,{t:'erreur',texte:'Photo illisible, réessaie.',champ:'photo'});break}
        case'sondage':if(p)game.voterSalon(p.id,m.cle,m.choix);break;
        case'answer':if(p)game.answer(p.id,m.i,m.n);break;
        case'vote':if(p)game.voter(p.id,m.i,m.n);break;
        case'imposer':if(p)game.imposer(p.id,m.n);break;
        case'robot':if(chef&&!game.enJeu){if(NIVEAUX[m.niveau])for(const x of game.list())if(x.bot)x.bot=m.niveau;ajouter(game,m.niveau)}break;
        case'niveau':if(chef&&NIVEAUX[m.niveau]){for(const x of game.list())if(x.bot)x.bot=m.niveau}break;
        case'pouvoir':if(p)game.attaquer(p.id,m.k??null,m.cible,m.n);break;
        case'relier':if(p)game.relier(p.id,m.g,m.d,m.n);break;
        case'trier':if(p)game.trier(p.id,m.i,m.cote,m.n);break;
        case'regler':if(chef)game.regler(par,m.r);break;
        case'start':if(chef)game.start(par);break;
        case'pause':if(chef)game.pause(par);break;
        case'skip':if(chef)game.skip(par);break;
        case'stop':if(chef)game.stop(par);break;
        case'quit':if(p)partir(p.id);break;
        case'kick':if(chef&&m.id!==p?.id&&game.players.has(m.id))partir(m.id);break}});
    ws.on('close',()=>{tvs.delete(ws);const id=phones.get(ws);phones.delete(ws);if(id)game.setOnline(id,false)})});
  function partir(id){for(const[w,x]of phones)if(x===id){phones.set(w,null);envoie(w,{t:'oublie',sorti:true})}game.remove(id)}

  const reel=await new Promise((ok,ko)=>{let p=port;const essai=()=>srv.listen(p);srv.on('error',e=>{if(e.code==='EADDRINUSE'&&p&&p<port+10){p++;essai()}else ko(e)});srv.on('listening',()=>ok(srv.address().port));essai()});
  async function adresse(){const l=`http://${ip||adresses()[0]||'localhost'}:${reel}`;if(l!==lien){lien=l;qr=await QR.toString(l+'/',{type:'svg',margin:1,color:{dark:'#2a1538',light:'#ffffff'}});game.onChange()}}
  if(!defis.ok)game.regl.defis=false;
  await adresse();
  const h=[setInterval(()=>{jouer(game);game.update()},50),setInterval(adresse,5000),setInterval(()=>{for(const ws of wss.clients){if(!ws.vivant){ws.terminate();continue}ws.vivant=false;ws.ping()}},4000)];
  return{game,port:reel,erreurs,nb:bank.length,get lien(){return lien},async fermer(){h.forEach(clearInterval);for(const p of game.list())p.photo=null;for(const w of wss.clients)w.terminate();await new Promise(r=>srv.close(r))}}}

if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const s=await demarrer({port:+process.env.PORT||3000}).catch(e=>{console.error('\n'+e.message+'\n');process.exit(1)});
  const tv=`http://localhost:${s.port}/tv`,autres=adresses().slice(1);
  console.log(`\n  POWER IS KNOWLEDGE   ${s.nb} questions chargées\n\n  Télé       : ${tv}\n  Téléphones : ${s.lien}  (ou le QR code affiché sur la télé)\n`);
  if(autres.length)console.log(`  Si les téléphones ne se connectent pas, relance avec une autre adresse :\n${autres.map(a=>`    IP=${a} npm start`).join('\n')}\n`);
  if(s.erreurs.length)console.log(`  Questions ignorées :\n${s.erreurs.map(e=>'   - '+e).join('\n')}\n`);
  console.log('  Pour arrêter : Ctrl + C\n');
  if(process.platform==='darwin'){
    spawn('caffeinate',['-di','-w',String(process.pid)],{stdio:'ignore'}).on('error',()=>{});
    if(!process.env.SANS_NAVIGATEUR)spawn('open',[tv],{stdio:'ignore'}).on('error',()=>{})}
  for(const sig of['SIGINT','SIGTERM'])process.on(sig,async()=>{await s.fermer();process.exit(0)})}
