// Musique et bruitages, joués avec de vrais instruments échantillonnés (voir client/sons/CREDITS.md).
const DEMI={C:0,'C#':1,D:2,'D#':3,E:4,F:5,'F#':6,G:7,'G#':8,A:9,'A#':10,B:11};
const note=s=>{const m=/^([A-G]#?)(\d)$/.exec(s);return m?DEMI[m[1]]+12*(+m[2]+1):null},hz=n=>440*2**((n-69)/12);
const L=s=>s.trim().split(/\s+/).map(note),acc=s=>s.split(' ').map(note);
// mes : [basse, mélodie, accord]. Batterie : un caractère par pas. k grosse caisse, s caisse claire, h charleston, r ride, c clap, w woodblock, b cloche
export const MORCEAUX={
accueil:{bpm:124,div:2,swing:.64,basse:'acousticbass',lead:'vibraphone',vl:.5,acc:'electricpiano1',vol:1,mes:[
 ['C3 . E3 . G3 . A3 .','G4 . E5 . D5 C5 . A4','E4 G4 A4'],['A2 . C#3 . E3 . G3 .','. . C#5 . E5 . G5 .','C#4 E4 G4'],['D3 . F3 . A3 . C4 .','F5 . D5 . A4 . C5 .','F4 A4 C5'],['G2 . B2 . D3 . F3 .','B4 . D5 . F5 . E5 D5','F4 G4 B4'],
 ['C3 . G2 . A2 . B2 .','C5 . E5 G5 . E5 C5 .','E4 G4 A4'],['A2 . E3 . G3 . C#3 .','C#5 . E5 . A5 . G5 .','C#4 E4 G4'],['D3 . A2 . G2 . B2 .','F5 E5 D5 . B4 . D5 .','F4 A4 C5'],['C3 . G2 . C3 . . .','C5 . . G4 C5 . . .','E4 G4 C5']],
 stab:'..x...x.',k:'x...x...',s:'..x...x.',r:'x.xxx.xx'},
vote:{bpm:112,div:4,swing:.54,basse:'slapbass1',lead:'clavinet',vl:.42,acc:'electricpiano1',vol:.95,mes:[
 ['G2 . . G2 . . A#2 . C3 . . C#3 D3 . F3 .','G5 . . . F5 . D5 . . . . . C5 D5 . .','A#3 D4 F4'],['G2 . . G2 . . A#2 . C3 . . C#3 D3 . F2 .','. . D5 . F5 . . G5 . . A#5 . G5 . . .','A#3 D4 F4'],
 ['C3 . . C3 . . D#3 . F3 . . F#3 G3 . A#3 .','G5 . . . F5 . D#5 . . . . . C5 D#5 . .','A#3 D#4 G4'],['D3 . . D3 . . F3 . D3 . . C3 A#2 . A2 .','D5 . F#5 . A5 . . C6 . . A5 . F#5 . D5 .','C4 F#4 A4']],
 stab:'....x.....x.....',k:'x.....x...x.....',s:'....x.......x..x',h:'x.xxx.x.x.xxx.xx',b:'x...x...x...x...'},
question:{bpm:104,div:2,swing:.5,basse:'pizzicatostrings',lead:'pizzicatostrings',vl:.5,acc:'tremolostrings',vol:.95,tension:true,nappe:true,mes:[
 ['A2 . A2 . A2 . G2 G#2','A4 . C5 . E5 . D#5 .','A3 C4 E4'],['A2 . A2 . A2 . B2 C3','A4 . C5 . E5 . F5 E5','A3 C4 E4'],['F2 . F2 . F2 . G2 G#2','A4 . C5 . F5 . E5 .','A3 C4 F4'],['E2 . E2 . E2 . F2 G#2','G#4 . B4 . D5 . E5 D5','G#3 B3 E4']],
 stab:'........',t:'x...x...',w:'xoxoxoxo'},
defi:{bpm:148,div:2,swing:.5,basse:'slapbass1',lead:'xylophone',vl:.42,acc:'brightacousticpiano',vol:.9,mes:[
 ['D3 . A2 . D3 . F3 .','D5 F5 A5 . F5 . D5 .','F4 A4 D5'],['G2 . D3 . G2 . B2 .','B4 D5 G5 . D5 . B4 .','G4 B4 D5'],['C3 . G2 . C3 . E3 .','C5 E5 G5 . E5 . C5 .','E4 G4 C5'],['A2 . E3 . A2 . C#3 .','C#5 E5 A5 . G5 . E5 .','E4 G4 C#5'],
 ['D3 . A2 . D3 . F3 .','A5 . F5 A5 . F5 D5 .','F4 A4 D5'],['G2 . D3 . G2 . B2 .','G5 . D5 G5 . D5 B4 .','G4 B4 D5'],['A#2 . F3 . A#2 . D3 .','F5 . D5 F5 . D5 A#4 .','F4 A#4 D5'],['A2 . E3 . C#3 . A2 .','E5 F5 G5 A5 . . . .','E4 G4 C#5']],
 stab:'..x...x.',k:'x.x.x.x.',s:'..x...x.',h:'xxxxxxxx',w:'....x.x.'},
finale:{bpm:126,div:2,swing:.5,basse:'acousticbass',lead:'brasssection',vl:.34,acc:'stringensemble1',vol:.9,tension:true,mes:[
 ['D2 . D3 D2 . D3 D2 .','D5 . . A4 D5 . F5 .','D4 F4 A4'],['D2 . D3 D2 . D3 D2 .','E5 . F5 . E5 . D5 .','D4 F4 A4'],['A#2 . A#3 A#2 . A#3 A#2 .','D5 . . A#4 D5 . F5 .','D4 F4 A#4'],['C3 . C4 C3 . C4 C3 .','G5 . F5 . E5 . C5 .','E4 G4 C5'],
 ['D2 . D3 D2 . D3 D2 .','A5 . . F5 D5 . F5 .','D4 F4 A4'],['F2 . F3 F2 . F3 F2 .','A5 . G5 . F5 . C5 .','F4 A4 C5'],['G2 . G3 G2 . G3 G2 .','A#5 . A5 . G5 . D5 .','G4 A#4 D5'],['A2 . A3 A2 . A3 C#3 .','A5 . . . C#5 . E5 .','E4 G4 C#5']],
 stab:'x..x..x.',t:'x..x..x.',s:'x.xxx.xx',h:'..x...x.'},
fin:{bpm:132,div:2,swing:.5,basse:'slapbass1',lead:'brasssection',vl:.4,acc:'brightacousticpiano',vol:1,mes:[
 ['C3 . G2 . C3 . G2 .','C5 . C5 C5 E5 . G5 .','E4 G4 C5'],['F2 . C3 . F2 . A2 .','A5 . G5 . F5 . C5 .','F4 A4 C5'],['G2 . D3 . G2 . B2 .','D5 . D5 D5 F5 . B5 .','F4 G4 B4'],['C3 . G2 . E3 . G2 .','C6 . B5 . G5 . E5 .','E4 G4 C5'],
 ['A2 . E3 . A2 . E3 .','C5 . C5 C5 E5 . A5 .','E4 A4 C5'],['F2 . C3 . F2 . C3 .','A5 . A5 G5 F5 . C5 .','F4 A4 C5'],['G2 . D3 . F3 . B2 .','D5 E5 F5 . G5 . B5 .','F4 G4 B4'],['C3 . G2 . C3 . . .','C6 . G5 . C6 . . .','E4 G4 C5']],
 stab:'..x...x.',k:'x...x...',s:'..x...x.',c:'..x...x.',h:'xxxxxxxx'}};
for(const m of Object.values(MORCEAUX))m.cache=m.mes.map(([b,l,a])=>[L(b),L(l),acc(a)]);

export async function charger(ctx,lire){const B={},noms=await (await lire('liste.json')).json();
  await Promise.all(noms.map(async n=>{try{const b=await ctx.decodeAudioData(await (await lire(n+'.mp3')).arrayBuffer()),d=b.getChannelData(0);let i=0,p=0;while(i<d.length&&Math.abs(d[i])<.004)i++;for(let k=0;k<d.length;k+=3)p=Math.max(p,Math.abs(d[k]));
    const m=n.startsWith('k-')?null:/^(.*)-(\d+)$/.exec(n);(B[m?m[1]:n]??=[]).push({m:m?+m[2]:60,b,o:Math.max(0,i/b.sampleRate-.002),g:Math.min(6,.9/(p||1))})}catch{}}));return B}

export function moteur(ctx,B){
  const sortie=ctx.createDynamicsCompressor();sortie.threshold.value=-13;sortie.ratio.value=4;sortie.attack.value=.004;sortie.release.value=.18;const maitre=ctx.createGain();maitre.gain.value=1;const garde=ctx.createDynamicsCompressor();garde.threshold.value=-4;garde.knee.value=0;garde.ratio.value=20;garde.attack.value=.001;garde.release.value=.09;sortie.connect(maitre).connect(garde).connect(ctx.destination);
  // La résonance d’un plateau de télé
  const salle=ctx.createConvolver(),ir=ctx.createBuffer(2,ctx.sampleRate*1.5|0,ctx.sampleRate);for(let c=0;c<2;c++){const d=ir.getChannelData(c);for(let i=0;i<d.length;i++){const x=i/d.length;d[i]=(Math.random()*2-1)*(1-x)**3.2*(i<900?i/900:1)}}salle.buffer=ir;const retour=ctx.createGain();retour.gain.value=.5;salle.connect(retour).connect(sortie);
  const bus={},envoi={};for(const[k,v,r]of[['musique',.5,.16],['fx',.9,.26]]){bus[k]=ctx.createGain();bus[k].gain.value=v;bus[k].connect(sortie);envoi[k]=ctx.createGain();envoi[k].gain.value=r;bus[k].connect(envoi[k]).connect(salle)}
  const bruit=ctx.createBuffer(1,ctx.sampleRate*2,ctx.sampleRate),bd=bruit.getChannelData(0);for(let i=0;i<bd.length;i++)bd[i]=Math.random()*2-1;
  let f=bus.fx;
  // Joue la note la plus proche de la banque, en ajustant sa hauteur. gliss : hauteur d’arrivée ; r : vitesse directe
  function jo(inst,n,t,{d=0,v=.5,pan=0,gliss,r,a=0,o=f,pas=0,filtre}={}){const l=B[inst];if(!l)return;const e=n==null?l[0]:l.reduce((x,y)=>Math.abs(y.m-n)<Math.abs(x.m-n)?y:x),s=ctx.createBufferSource(),g=ctx.createGain(),q=r??(n==null?1:2**((n-e.m)/12));s.buffer=e.b;s.playbackRate.setValueAtTime(q,t);if(gliss!==undefined)s.playbackRate.exponentialRampToValueAtTime(n==null?q*gliss:2**((gliss-e.m)/12),t+(pas||d||.4));
    const vol=v*e.g,fin=d?d+.09:e.b.duration/q;if(a){g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(Math.max(.0002,vol),t+a)}else g.gain.setValueAtTime(vol,t);if(d){g.gain.setValueAtTime(vol,t+Math.max(a,d));g.gain.exponentialRampToValueAtTime(.0008,t+Math.max(a,d)+.09)}
    let x=s;if(filtre){const b=ctx.createBiquadFilter();b.type=filtre[0];b.Q.value=filtre[3]??1;b.frequency.setValueAtTime(filtre[1],t);if(filtre[2])b.frequency.exponentialRampToValueAtTime(filtre[2],t+(filtre[4]??d??.3));x.connect(b);x=b}x.connect(g);if(pan&&ctx.createStereoPanner){const p=ctx.createStereoPanner();p.pan.value=pan;g.connect(p).connect(o)}else g.connect(o);s.start(t,e.o);s.stop(t+fin+.05)}
  const P=(n,t,v=.5,o={})=>jo('perc',n,t,{v,...o}),K=(n,t,v=.5,o={})=>jo('k-'+n,null,t,{v,...o}),pan=()=>Math.random()*1.4-.7;
  const env=(g,t,a,v,d)=>{g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(Math.max(v,.0002),t+a);g.gain.exponentialRampToValueAtTime(.0001,t+a+d)};
  function souffle(t,d,v,{type='bandpass',f1=2000,f2,q=1,a=.002}={}){const x=ctx.createBufferSource(),b=ctx.createBiquadFilter(),g=ctx.createGain();x.buffer=bruit;x.loop=true;b.type=type;b.Q.value=q;b.frequency.setValueAtTime(f1,t);if(f2)b.frequency.exponentialRampToValueAtTime(f2,t+d);env(g,t,a,v,d);x.connect(b).connect(g).connect(f);x.start(t,Math.random());x.stop(t+a+d+.03)}
  function ressort(t,b=170,v=.5){const x=ctx.createOscillator(),g=ctx.createGain(),l=ctx.createOscillator(),lg=ctx.createGain(),q=ctx.createBiquadFilter();x.type='sawtooth';x.frequency.setValueAtTime(b,t);x.frequency.exponentialRampToValueAtTime(b*1.7,t+.5);l.frequency.setValueAtTime(26,t);l.frequency.linearRampToValueAtTime(13,t+.6);lg.gain.setValueAtTime(b*.55,t);lg.gain.exponentialRampToValueAtTime(1,t+.65);q.type='bandpass';q.Q.value=3;q.frequency.setValueAtTime(500,t);q.frequency.exponentialRampToValueAtTime(1500,t+.5);l.connect(lg).connect(x.frequency);env(g,t,.005,v,.62);x.connect(q).connect(g).connect(f);for(const o of[x,l]){o.start(t);o.stop(t+.75)}}
  const accord=(inst,l,t,o)=>l.forEach(n=>jo(inst,n,t,o)),suite=(inst,l,t,e,o={})=>l.forEach((n,k)=>jo(inst,n,t+k*e,{...o}));
  const roule=(t,d,v,n=38)=>{const m=d*26|0;for(let i=0;i<m;i++)P(n,t+i/26+(Math.random()-.5)*.006,v*(.18+.82*(i/m)**1.5)*(i%2?.8:1),{pan:i%2?-.12:.12})};
  const foule=(t,d,v=.6)=>{const l=(B.applause?.[0].b.duration??3)-.5;for(let i=0;i*1.1<d;i++)jo('applause',null,t+i*1.1+Math.random()*.2,{v,r:.88+Math.random()*.26,pan:pan(),a:.12,d:Math.min(l,d-i*1.1+.4)});for(let i=0;i<d*.9;i++)Math.random()<.5&&jo('whistle',76+Math.random()*9,t+.4+Math.random()*d*.8,{v:.09,d:.35,a:.04,gliss:84+Math.random()*7,pas:.3,pan:pan()})};

  // ─── Séquenceur ───
  let M=null,sm=null,pas=0,quand=0,tempo=()=>1;
  function joue(m,o,p,t,dp){const n=8*m.div/2,i=p%n,mes=p/n|0,[b,l,a]=m.cache[mes%m.cache.length],on=k=>m[k]?.[i]==='x';
    if(b[i]!=null)jo(m.basse,b[i],t,{o,v:.62,d:dp*1.7});if(l[i]!=null){let q=1;while(i+q<n&&l[i+q]==null)q++;jo(m.lead,l[i],t,{o,v:m.vl,d:Math.min(q,3)*dp*.92,pan:.18})}
    if(m.nappe){if(i===0)a.forEach((x,k)=>jo(m.acc,x,t,{o,v:.13,a:.12,d:dp*n*.95,pan:(k-1)*.4}))}else if(on('stab'))a.forEach((x,k)=>jo(m.acc,x,t,{o,v:.2,d:dp*.7,pan:-.3+(k-1)*.2}));
    const D=(q,v,x)=>jo('perc',q,t,{o,v,pan:x});if(on('k'))D(36,.6,0);if(on('s'))D(38,m.lead==='vibraphone'?.2:.38,.05);if(on('h'))D(i%(n/2)===n/2-1?46:42,.17,.3);if(on('r'))D(51,.17,.3);if(on('c'))D(39,.3,-.15);if(on('b'))D(56,.13,-.4);if(on('t'))jo('timpani',b[i]??45,t,{o,v:.3,d:.5});if(m.w&&m.w[i]!=='.')D(m.w[i]==='x'?76:77,.26,-.25);if(i===0&&mes&&mes%8===0&&m.k)D(49,.3,.2)}
  const duree=(m,p)=>{const d=60/(m.bpm*(m.tension?tempo():1))/m.div;return d*2*(p%2?1-m.swing:m.swing)};
  function avance(jusqua=ctx.currentTime+.22){if(!M)return;if(quand<ctx.currentTime)quand=ctx.currentTime+.03;while(quand<jusqua){const d=duree(M,pas);joue(M,sm,pas,quand,d);quand+=d;pas++}}
  const musique=(nom,{delai=0,vitesse}={})=>{const m=nom?MORCEAUX[nom]:null;if(vitesse)tempo=vitesse;if(m&&m===M)return;const t=ctx.currentTime;if(sm){const o=sm;o.gain.cancelScheduledValues(t);o.gain.setValueAtTime(o.gain.value,t);o.gain.linearRampToValueAtTime(0,t+.3);setTimeout(()=>o.disconnect(),2500)}M=m;sm=null;if(m){sm=ctx.createGain();sm.gain.value=m.vol;sm.connect(bus.musique);pas=0;quand=t+.12+delai}};

  // ─── Bruitages ───
  const FX={
    arrivee(t){jo('whistle',86,t,{v:.34,d:.42,gliss:64,pas:.44});K('impactsoftheavy000',t+.45,.9);P(55,t+.45,.3);suite('orchestralharp',[67,72,76,79,84],t+.5,.05,{v:.34})},
    ploc(t){K('impactbellheavy002',t,.95,{r:2.1});K('impactwoodlight001',t,.8)},                    // la sonnette du comptoir
    pop(t,k=0){K('drop004',t,1,{r:.8+k*.09});jo('xylophone',72+[0,4,7,12,16,19,24][k%7],t,{v:.7})},
    rideau(t){jo('reversecymbal',null,t,{v:.4,r:2.4,d:.42});souffle(t,.4,.28,{f1:350,f2:2600,q:1.2,a:.1});P(55,t+.44,.24);souffle(t+.44,.4,.2,{f1:2400,f2:300,q:1.2,a:.04})},
    pas(t){for(let i=0;i<9;i++)K('footstepwood00'+i%4,t+i*.088,.5,{r:1.15+Math.random()*.3,pan:-.5+i*.12})},
    impose(t){jo('orchestrahit',60,t,{v:.6});jo('timpani',41,t,{v:.6});K('impactmetalheavy001',t,.5,{r:.7});P(49,t,.5);jo('orchestrahit',55,t+.34,{v:.6});K('impactplankmedium000',t+.34,.8);K('impactplankmedium002',t+.5,.8)},
    tirage(t,k=0){P(k%2?77:76,t,1.1);P(75,t,.6)},
    porte(t){P(74,t,.35,{r:.55});K('impactwoodheavy000',t+.42,.7);suite('orchestralharp',[55,60,64,67,72,76,79,84,88],t+.46,.045,{v:.4});P(81,t+.86,.3)},
    roulement(t,d=2){roule(t,d,.5);P(49,t+d,.34);jo('timpani',41,t+d,{v:.5})},
    bonne(t){accord('brasssection',[60,64,67],t,{v:.24,d:.13});accord('brasssection',[65,69,72,77],t+.18,{v:.28,d:.75});P(36,t+.18,.6);P(49,t+.18,.42);suite('glockenspiel',[84,89,93,96],t+.22,.07,{v:.26})},
    rate(t){[[58,.24],[57,.24],[56,.24],[55,.95]].forEach(([n,d],i)=>jo('trombone',n,t+i*.31,{v:.48,d,gliss:n-(i===3?1.6:.35),filtre:['lowpass',500,1700,4,d*.5]}));P(58,t+1.6,.34)},   // le trombone déçu
    tic(t,k=0){P(k>3?76:77,t,.55+k*.08);K('switch004',t,.4)},
    gong(t){jo('tubularbells',60,t,{v:.6});jo('timpani',41,t,{v:.4})},
    fanfare(t){[[60,0,.13],[60,.17,.1],[60,.3,.1],[65,.43,.34],[69,.8,.17],[72,1,1.1]].forEach(([n,q,d])=>accord('brasssection',[n,n+4,n+7],t+q,{v:.27,d}));for(const q of[0,.43,1]){jo('timpani',41,t+q,{v:.6});P(36,t+q,.5)}roule(t+.55,.42,.3);P(49,t+1,.6);P(52,t+1,.3)},
    bravo(t,d=2.6){foule(t,d,.75)},
    // Le présentateur : un petit bruit comique, jamais le même deux fois
    pouet(t){const l=[()=>{jo('mutedtrumpet',65,t,{v:.5,d:.1});jo('mutedtrumpet',58,t+.15,{v:.5,d:.26,gliss:56.5})},()=>ressort(t,170,.7),()=>P(58,t,.75),()=>{P(78,t,.75);P(79,t+.17,.75)},()=>{P(73,t,.6);P(74,t+.14,.6)},()=>{P(56,t,.5);P(56,t+.12,.35);P(55,t+.26,.35)},()=>jo('whistle',72,t,{v:.4,d:.32,gliss:88,pas:.3})];let i;do i=Math.random()*l.length|0;while(i===FX.der);FX.der=i;l[i]()},
    temps(t){for(const[n,q]of[[29,0],[30,.12],[29,.22],[30,.3],[29,.42]])P(n,t+q,.75,{pan:pan()});jo('reversecymbal',null,t+.3,{v:.5,r:1.9});for(let i=0;i<9;i++)jo('vibraphone',90-i*4,t+.45+i*.05,{v:.2,d:.12});jo('orchestrahit',60,t+1.15,{v:.45})},      // on rembobine les années
    lancer(t){souffle(t,.34,.5,{f1:400,f2:3000,q:1.4,a:.05});P(79,t,.32,{r:1.3})},
    gel(t){K('impactglassheavy000',t,.6);K('impactglassmedium001',t+.09,.5,{r:1.3});K('impactglasslight002',t+.2,.5,{r:1.5});suite('glockenspiel',[96,93,98,91],t+.05,.07,{v:.24})},
    gluant(t){for(let i=0;i<4;i++)K('impactsoftmedium001',t+i*.12,.75,{r:.55+Math.random()*.35,gliss:1.7,pas:.12});P(78,t+.08,.5,{r:.6});souffle(t,.5,.3,{f1:520,f2:170,q:3})},
    lettres(t){[0,7,3,10,5,12,1,8,14].forEach((n,i)=>jo('xylophone',72+n,t+i*.055,{v:.42,pan:pan()}));P(73,t,.4);P(74,t+.5,.4)},
    bombes(t){for(let i=0;i<6;i++)souffle(t+i*.045,.04,.16,{f1:5200});jo('gunshot',38,t+.3,{v:.7});jo('taikodrum',36,t+.3,{v:.6});K('impactgenericlight000',t+.36,.5,{r:.5});souffle(t+.3,.8,.5,{type:'lowpass',f1:1400,f2:120})},
    grignoteurs(t){for(let i=0;i<8;i++){K(i%2?'impactplankmedium003':'scratch001',t+i*.085,.55,{r:1.7+Math.random()*.7,pan:pan()})}P(78,t+.1,.3,{r:1.6});P(78,t+.4,.3,{r:1.9})},
    cadenas(t){for(let i=0;i<6;i++)K(i%2?'impactmetallight000':'impactmetallight002',t+i*.06,.45,{r:1+Math.random()*.5,pan:pan()});K('impactmetalheavy001',t+.44,.8);K('switch004',t+.46,.7)},
    marche(t,k=0){K('footstepwood000',t,.5);jo('xylophone',72+[0,2,4,5,7,9,11,12,14,16][k%10],t+.05,{v:.5});jo('pizzicatostrings',60+[0,2,4,5,7,9,11,12,14,16][k%10],t+.05,{v:.4})},
    cloche(t){for(const q of[0,.17,.34])K('impactbellheavy000',t+q,.7,{r:1.5});P(38,t+.55,.5);P(49,t+.62,.4)},
    estrade(t,d=.7){jo('timpani',36,t,{v:.5,d,gliss:44,pas:d});for(let i=0;i<d*9;i++)K('impactplankmedium00'+[0,2,3][i%3],t+i*.11,.28,{r:.6+i*.03});jo('taikodrum',40,t+d,{v:.65});K('impactwoodheavy002',t+d,.8,{r:.7})},
    suspense(t,d=3){roule(t,d,.62);[[45,0],[52,0],[57,.3],[61,.6]].forEach(([n,q])=>jo('tremolostrings',n,t+q*d,{v:.26,a:.5,d:d*(1-q)-.1,gliss:n+1.5,pas:d}));for(let i=0;i<d*2;i++)jo('timpani',41,t+i*.5,{v:.2+.4*i/(d*2)})},
    couronne(t){suite('orchestralharp',[60,64,67,72,76,79,84,88,91],t,.05,{v:.42});accord('choiraahs',[60,65,69,72],t+.3,{v:.3,a:.12,d:1.8});suite('glockenspiel',[84,88,91,96],t+.5,.09,{v:.26});P(81,t+.45,.4)},
    feu(t){jo('whistle',74,t,{v:.16,d:.34,gliss:96,pas:.36});jo('gunshot',46,t+.4,{v:.7,pan:pan()});for(let i=0;i<9;i++)souffle(t+.52+Math.random()*.7,.03,.22,{f1:4300})},
    turbo(t){jo('reversecymbal',null,t,{v:.5,r:1.7});accord('brasssection',[55,62,67],t+.45,{v:.26,d:.5,gliss:undefined});[55,62,67].forEach(n=>jo('brasssection',n,t+.1,{v:.18,d:.34,gliss:n+5,pas:.34}));souffle(t,.55,.4,{type:'lowpass',f1:300,f2:3500,a:.3});P(49,t+.45,.55);P(36,t+.45,.7)}};
  return{ctx,bus,maitre,musique,avance,jouer(n,t,...a){FX[n]?.(t,...a)},get morceau(){return M}}}

const lire=(k,d)=>{try{return JSON.parse(localStorage.getItem('gm-son-'+k))??d}catch{return d}};
// Rien ne sonne avant le premier clic : les navigateurs l’interdisent.
export const son={actif:false,on:{musique:lire('musique',true),fx:lire('fx',true)},voulu:null,
  async activer(){if(this.ctx){this.ctx.resume();return}const C=window.AudioContext||window.webkitAudioContext;if(!C)return;const ctx=this.ctx=new C();ctx.resume();this.actif=true;const B=await charger(ctx,n=>fetch('/sons/'+n));this.m=moteur(ctx,B);this.appliquer();this.volume(this.v??3);setInterval(()=>this.m.avance(),45);if(this.voulu)this.m.musique(...this.voulu)},
  appliquer(){if(!this.m)return;const t=this.ctx.currentTime;this.m.bus.musique.gain.setTargetAtTime(this.on.musique?.5*(this.sourdine?.12:1):0,t,.06);this.m.bus.fx.gain.setTargetAtTime(this.on.fx?.9:0,t,.03)},
  bascule(k){this.on[k]=!this.on[k];try{localStorage.setItem('gm-son-'+k,this.on[k])}catch{}this.appliquer()},
  volume(v){this.v=v;this.m?.maitre.gain.setTargetAtTime([0,.35,.65,1,1.4][v]??1,this.ctx.currentTime,.05)},
  baisser(x){this.sourdine=x;this.appliquer()},
  musique(nom,o){this.voulu=[nom,o];this.m?.musique(nom,o)},
  fx(nom,{dans=0,a=[]}={}){if(this.m&&this.on.fx&&!document.hidden)this.m.jouer(nom,this.ctx.currentTime+.01+dans,...a)}};
