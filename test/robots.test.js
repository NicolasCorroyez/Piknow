// 6 faux téléphones et une télé jouent une partie entière sur un vrai serveur, accéléré.
import test from 'node:test';
import assert from 'node:assert/strict';
import WebSocket from 'ws';
import {demarrer} from '../server/index.js';
import {CHARS} from '../server/game.js';
const dur={intro:100,vote:500,constat:200,constatCourt:100,porte:100,egalite:30,pouvoir:500,attaque:60,parAttaque:20,lecture:60,question:700,resultat:150,classement:180,defiintro:80,defi:1200,defiresultat:120,finaleintro:80,fquestion:500,fresultat:80,podium:200};
const wait=ms=>new Promise(r=>setTimeout(r,ms)),alea=n=>Math.random()*n|0;
const jusqua=async(f,quoi)=>{for(let i=0;i<4000;i++){if(f())return;await wait(10)}assert.fail('délai dépassé : '+quoi)};
function tel(port,token){const c={token,S:null,fuites:[],faits:new Set(),ws:new WebSocket(`ws://localhost:${port}/ws`),send(m){c.ws.readyState===1&&c.ws.send(JSON.stringify(m))}};c.pret=new Promise(r=>c.ws.on('open',()=>{c.send({t:'hello',token});r()}));
  c.ws.on('message',b=>{const m=JSON.parse(b);if(m.t==='token')c.token=m.token;if(m.t==='erreur')c.erreur=m.texte;if(m.t==='oublie')c.oublie=true;if(m.t!=='phone')return;c.S=m;
    if(m.phase!=='resultat'&&m.q&&'ok'in m.q)c.fuites.push('ok');if(m.phase!=='defiresultat'&&m.defi?.sol)c.fuites.push('sol');if(m.players?.some(p=>'vote'in p))c.fuites.push('vote');
    if(!c.joue||!m.me||m.paused)return;const une=(k,f)=>{if(!c.faits.has(k)){c.faits.add(k);setTimeout(f,20+Math.random()*150)}},n=m.q?.n;
    if(m.phase==='vote')une('v'+n,()=>c.send({t:'vote',i:alea(m.v.cats.length),n}));if(m.phase==='constat'&&m.me.peutImposer&&Math.random()<.3)une('i'+n,()=>c.send({t:'imposer',n}));
    if(m.phase==='pouvoir'&&m.me.main)une('p'+n,()=>{const l=m.players.filter(p=>p.id!==m.me.id);c.send({t:'pouvoir',k:m.me.main[alea(2)],cible:l[alea(l.length)].id,n})});
    if(m.phase==='question')une('q'+n,()=>c.send({t:'answer',i:alea(4),n}));
    if(m.phase==='defi'&&m.me.defi&&!m.me.defi.fini){const f=m.me.defi,d=m.defi;une('d'+d.n+'-'+f.coups,()=>d.type==='trier'?c.send({t:'trier',i:f.i,cote:alea(2),n:d.n}):c.send({t:'relier',g:[0,1,2,3,4,5].find(i=>!(i in f.faits)),d:[0,1,2,3,4,5].filter(x=>!Object.values(f.faits).includes(x))[alea(6-f.bons)],n:d.n}))}});return c}

test('partie complète à 6 jusqu’au trophée, avec déconnexion, photo et revanche',async()=>{
  const s=await demarrer({port:0,dur,memo:null});try{
    let T,fuiteTv=0,impose=0;const vues=new Set(),tv=new WebSocket(`ws://localhost:${s.port}/ws`);tv.on('open',()=>tv.send('{"t":"tv"}'));tv.on('message',b=>{T=JSON.parse(b);vues.add(T.phase);if(T.phase==='question'&&T.q.reponses)fuiteTv++;if(T.v?.impose)impose++});
    const l=[];for(let i=0;i<6;i++){const c=tel(s.port);await c.pret;c.send({t:'join',name:'Robot '+i,char:CHARS[i]});await jusqua(()=>c.S?.me,'inscription');l.push(c)}
    const sept=tel(s.port);await sept.pret;sept.send({t:'join',name:'Sept',char:CHARS[6]});await jusqua(()=>sept.erreur,'refus du 7e');
    const jpg=Buffer.concat([Buffer.from([0xff,0xd8,0xff]),Buffer.alloc(3000,7)]);l[2].send({t:'photo',data:'data:image/jpeg;base64,'+jpg.toString('base64')});l[3].send({t:'photo',data:'data:image/jpeg;base64,'+Buffer.alloc(3000,60).toString('base64')});
    await jusqua(()=>T.players[2].photoV===1&&l[3].erreur,'photos');const r=await fetch(`http://localhost:${s.port}/photo/${T.players[2].id}`);assert.equal((await r.arrayBuffer()).byteLength,jpg.length);
    l.forEach(c=>c.joue=true);l[1].send({t:'start'});await wait(50);assert.equal(T.phase,'lobby');l[0].send({t:'regler',r:{format:'complete'}});l[0].send({t:'start'});
    await jusqua(()=>T.phase==='resultat','premier résultat');const avant=l[4].S.me;
    l[4].ws.terminate();await jusqua(()=>!T.players[4].online,'déconnexion vue');
    const retour=tel(s.port,l[4].token);retour.joue=true;await jusqua(()=>retour.S?.me,'retour');assert.equal(retour.S.me.name,avant.name);assert.ok(retour.S.me.score>=avant.score);l[4]=retour;
    await jusqua(()=>T.phase==='fin','fin');assert.equal(T.players.length,6);assert.ok(T.players.every(p=>p.online&&p.score>=0));assert.deepEqual(l.flatMap(c=>c.fuites),[]);assert.equal(fuiteTv,0);assert.ok(impose>0);
    assert.ok(T.vainqueur||T.players.some(p=>p.rank===1));assert.equal(l[0].S.players.length,6);
    for(const p of['intro','vote','constat','porte','pouvoir','attaque','lecture','question','resultat','defiintro','defi','defiresultat','classement','finaleintro','podium','fin'])assert.ok(vues.has(p),p);
    l[0].send({t:'start'});await jusqua(()=>T.phase==='intro','revanche');assert.ok(T.players.every(p=>p.score===0));assert.equal(T.players[2].photoV,1);
    l[0].send({t:'kick',id:T.players[5].id});await jusqua(()=>l[5].oublie&&T.players.length===5,'exclusion');
    for(const u of['/../package.json','/%2e%2e/package.json','/server/game.js','/photo/rien'])assert.equal((await fetch(`http://localhost:${s.port}${u}`)).status,404,u);
    assert.match(T.qr,/^<svg/)
  }finally{await s.fermer()}});
