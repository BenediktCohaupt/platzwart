/* ==================== 1. Daten und Regeln (ohne Oberfläche, wird separat getestet) ==================== */
//#LOGIK
const MAXLV=50,STEP=10,GROW=1.13;
/* Bauteile, die beim Ausbauen Stück für Stück dazukommen */
const PROPS={blume:'Blumenkübel',lampe:'Laterne',bank:'Sitzbank',schirm:'Sonnenschirm',stuhl:'Liegestuhl',schild:'Wegweiser',fahne:'Fahne',busch:'Strauch',
  feuer:'Feuerschale',kiste:'Getränkekisten',brett:'Surfbrett',grill:'Grill',rad:'Fahrrad',zwerg:'Gartenzwerg',tisch:'Picknicktisch',fass:'Holzfass',
  ski:'Skier',baum:'Bäumchen',korb:'Mülleimer',boot:'Kanu',ring:'Schwimmring',anker:'Anker',kuh:'Kuh',katze:'Platzkatze'};
const GRADE=['','mit Blumen','mit Lichterkette','auf Silbersockel','auf Goldsockel'];
/* t: w = Wasser und Sonne, i = drinnen, n = abends, d = immer */
const ST=(n,k,o,t,p)=>({n,k,o:o||{},t,p:p.split(' ')});
const AREAS=[
 {name:'Waldsee',sub:'Wiese, Wald und ein stiller See',cost:0,am:1,rm:1,st:[
  ST('Zeltwiese','tents',{c:['#ff7a59','#ffd166','#4fb3bf']},'d','feuer lampe bank busch schild fahne tisch zwerg'),
  ST('Kiosk','hut',{wall:'#fff1d6',roof:'#d9483b',aw:'#ff6b5e',icon:'eis'},'w','kiste schirm tisch blume korb fahne bank lampe'),
  ST('Grillplatz','grill',{},'n','tisch grill bank fass feuer lampe kiste schirm'),
  ST('Bootsverleih','boats',{wall:'#8ec5d6',roof:'#3a6ea5',icon:'boot'},'w','boot ring schild boot bank fahne stuhl lampe'),
  ST('Waschhaus','hut',{wall:'#e6eef5',roof:'#5b8fb9',aw:'#8fc7e8',icon:'tropfen'},'i','blume korb lampe busch bank rad schild katze'),
  ST('Spielplatz','play',{},'d','bank baum blume rad schild busch zwerg fahne'),
  ST('Wohnmobilplätze','campers',{c:['#ffffff','#e8f0e4','#fff3dc'],s:'#4a9b6e'},'d','stuhl schirm rad lampe tisch blume grill katze'),
  ST('Waldbühne','stage',{c:'#8b5cf6'},'n','fahne lampe kiste bank fass feuer schild blume')]},
 {name:'Nordseestrand',sub:'Dünen, Wind und Leuchtturm',cost:0,am:0,rm:0,st:[
  ST('Strandkörbe','baskets',{},'w','ring stuhl schirm fahne schild anker blume lampe'),
  ST('Fischbude','hut',{wall:'#dff1f5',roof:'#1f6f8b',aw:'#3aa6b9',icon:'fisch'},'d','kiste tisch anker fass korb schirm lampe fahne'),
  ST('Surfschule','surf',{wall:'#ffe3b0',roof:'#f08a4b',icon:'welle'},'w','brett brett fahne ring bank stuhl brett schild'),
  ST('Dünenzelte','tents',{c:['#5bb5d1','#f4f1de','#ef8354']},'d','lampe feuer stuhl schild bank busch rad zwerg'),
  ST('Beachvolleyball','volley',{},'w','bank schirm ring kiste fahne stuhl lampe schild'),
  ST('Strandsauna','barrel',{},'i','fass lampe bank busch kiste blume feuer schild'),
  ST('Strandbar','bar',{wall:'#c98d56',icon:'glas'},'n','tisch schirm lampe fass stuhl feuer brett kiste'),
  ST('Leuchtturm','light',{},'n','anker bank fahne lampe boot busch schild katze')]},
 {name:'Alpental',sub:'Almen, Gipfel und klare Luft',cost:0,am:0,rm:0,st:[
  ST('Bergzelte','tents',{c:['#f25f5c','#f7b267','#70c1b3']},'d','feuer schild lampe bank baum fahne kiste zwerg'),
  ST('Käserei','hut',{wall:'#e9c891',roof:'#7a4b2b',aw:'#f2c14e',icon:'kaese'},'i','kuh fass kiste blume bank kuh lampe schild'),
  ST('Kletterwand','climb',{},'d','bank kiste schild baum fahne busch korb lampe'),
  ST('Sommerrodelbahn','rodel',{},'w','schild bank baum fahne blume korb kiste lampe'),
  ST('Hot Tubs','tubs',{},'n','lampe stuhl busch fass blume bank feuer schild'),
  ST('Bergschule','hut',{wall:'#d8e2dc',roof:'#b23a48',aw:'#e56b6f',icon:'berg'},'i','ski ski bank schild rad fahne baum lampe'),
  ST('Panoramahütte','hut',{wall:'#b97a45',roof:'#5c3a21',aw:'#c9e4ca',icon:'glas',big:1},'d','tisch schirm blume fass tisch lampe fahne katze'),
  ST('Seilbahn','cable',{},'d','ski schild bank baum fahne lampe korb blume')]},
 {name:'Toskana',sub:'Zypressen, Wein und warme Nächte',cost:0,am:0,rm:0,st:[
  ST('Olivenhain-Plätze','campers',{c:['#fff8e7','#f6e7cb','#ffffff'],s:'#c8553d'},'d','baum stuhl tisch rad blume schirm lampe katze'),
  ST('Eisdiele','hut',{wall:'#ffe0e9',roof:'#e07a9b',aw:'#9ad1d4',icon:'eis'},'w','tisch schirm blume bank korb rad lampe fahne'),
  ST('Pool','pool',{},'w','stuhl schirm ring stuhl blume schirm lampe ring'),
  ST('Pizzaofen','oven',{},'n','tisch fass kiste lampe tisch blume schirm katze'),
  ST('Rollerverleih','hut',{wall:'#cfe8cf',roof:'#d98e04',aw:'#f6bd60',icon:'rad'},'d','rad rad schild blume rad bank fahne lampe'),
  ST('Weinkeller','hut',{wall:'#e8c39e',roof:'#a4452c',aw:'#7b2d43',icon:'traube',big:1},'i','fass fass tisch kiste blume lampe fass busch'),
  ST('Glamping-Kuppeln','domes',{},'d','stuhl blume lampe feuer schirm baum bank fahne'),
  ST('Amphitheater','stage',{c:'#d1495b',stone:1},'n','lampe bank fahne blume feuer bank kiste baum')]}];
/* Preis- und Ertragsfaktoren je Gebiet */
[[0,1,1],[3e9,8e7,1.6e6],[2e19,4e17,3.2e14],[5e29,8e27,2.6e23]].forEach((x,i)=>{AREAS[i].cost=x[0];AREAS[i].am=x[1];AREAS[i].rm=x[2]});
const CYC=[2,3,4,5,6,8,10,12];

const RAR=[{n:'Gewöhnlich',c:'#a8b0bd',p:.6},{n:'Selten',c:'#5bb0ff',p:.28},{n:'Episch',c:'#c08bff',p:.1},{n:'Legendär',c:'#ffc24b',p:.02}];
/* ty: e = Ertrag, t = Tempo, r = Rabatt */
const MG=[
 {id:'uwe',n:'Uwe',s:'steht um fünf auf',r:0,ty:'t',b:.5,l:{h:'cap',hc:'#3f7d58',hair:'#8d8d8d',sk:'#f1c7a3',b:1,sh:'#5a8f69'}},
 {id:'gitte',n:'Gitte',s:'kennt jeden Stammgast',r:0,ty:'e',b:.5,l:{h:'bun',hair:'#c9b79c',sk:'#f6d3b5',sh:'#d96c75'}},
 {id:'malik',n:'Malik',s:'repariert einfach alles',r:0,ty:'r',b:.05,l:{h:'cap',hc:'#f08a24',hair:'#241c1c',sk:'#a06a42',sh:'#3d6fb4'}},
 {id:'ronja',n:'Ronja',s:'mäht im Laufschritt',r:0,ty:'t',b:.6,l:{h:'tail',hair:'#c65a2e',sk:'#fadcc4',sh:'#7cb342'}},
 {id:'enzo',n:'Enzo',s:'verkauft Eis im Regen',r:1,ty:'e',b:1,l:{h:'straw',hair:'#2b1d14',sk:'#dba57a',b:1,sh:'#f7f1e1'}},
 {id:'aylin',n:'Aylin',s:'plant auf die Minute',r:1,ty:'t',b:1,l:{h:'long',hair:'#33211a',sk:'#e0ab80',sh:'#8a5bd1'}},
 {id:'knut',n:'Knut',s:'handelt jeden Preis runter',r:1,ty:'r',b:.1,l:{h:'sailor',hair:'#e8e3d8',sk:'#f0c5a2',b:1,sh:'#21416b'}},
 {id:'mei',n:'Mei',s:'macht jeden Platz schöner',r:1,ty:'e',b:1.2,l:{h:'bob',hair:'#1b1b22',sk:'#f3cfa9',sh:'#ef6f8f'}},
 {id:'viktor',n:'Viktor',s:'war früher Hoteldirektor',r:2,ty:'e',b:2.5,l:{h:'top',hair:'#40322b',sk:'#eec09a',b:1,sh:'#2d2d3a'}},
 {id:'zola',n:'Zola',s:'lässt nachts die Musik spielen',r:2,ty:'t',b:2.5,l:{h:'afro',hair:'#2a1a16',sk:'#7d4e33',sh:'#ffb703'}},
 {id:'berta',n:'Berta',s:'Erfinderin mit Werkstatt',r:2,ty:'r',b:.2,l:{h:'goggles',hair:'#d8d0c4',sk:'#f6d3b5',sh:'#7a5c43'}},
 {id:'fuchs',n:'Direktor Fuchs',s:'Legende der Campingwelt',r:3,ty:'e',b:7,l:{h:'fox',hair:'#e8742c',sk:'#f08a3c',sh:'#24513b'}}];
const mgById=Object.fromEntries(MG.map(m=>[m.id,m]));

const RCOST=[2,5,10,20,35];
const TREE=[
 {k:'e',n:'Ertrag',d:'Mehr Geld aus jedem Angebot',x:[['Bessere Preise','Einnahmen +25 %'],['Stammgäste','Einnahmen +50 %'],['Vier Sterne','Einnahmen +100 %'],['Reiseblog','Einnahmen +150 %'],['Kultstatus','Einnahmen +250 %']]},
 {k:'o',n:'Organisation',d:'Günstiger bauen, stärkeres Team',x:[['Großeinkauf','Ausbau 5 % günstiger'],['Teamabend','Team wirkt 25 % stärker'],['Eigene Werkstatt','Ausbau weitere 10 % günstiger'],['Vorausplanung','Neue Saison startet mit 5 Stufen auf dem ersten Angebot'],['Meisterteam','Team wirkt weitere 50 % stärker']]},
 {k:'r',n:'Ruhe',d:'Verdienen, während du weg bist',x:[['Nachtwache','Abwesend 75 % statt 50 % der Einnahmen'],['Dauerbucher','Abwesend bis zu 8 statt 4 Stunden'],['Wetterfest','Schlechtes Wetter senkt nichts mehr'],['Selbstläufer','Abwesend volle Einnahmen'],['Winterquartier','Abwesend bis zu 24 Stunden']]}];
const EINC=[.25,.5,1,1.5,2.5];

/* Einsatz einer Person: 20 s dreifach, dann 2 min Pause. BN: erlaubte Namen laufender Schübe */
const EIN=20e3,EINP=120e3,BN=['Reisegruppe','Sturmschäden','Kein Strom','Neue Leitungen','Guter Bericht','Waschbär-Show','Party','Lagerfeuerabend','Aushilfe'];
const num=(v,a,b,d)=>{v=Number(v);return Number.isFinite(v)?Math.min(b,Math.max(a,v)):d};
const int=(v,a,b,d)=>Math.floor(num(v,a,b,d));
function freshS(){return{v:1,cash:35,run:0,total:0,area:0,ar:AREAS.map((_,i)=>({o:i===0?1:0,lv:Array(8).fill(0)})),stars:0,seasons:0,fp:0,res:{e:0,o:0,r:0},mgr:{},ads:0,pulls:0,buys:0,adn:0,last:Date.now(),day:'',amt:1,eco:0,evn:0,bo:[],born:Date.now()}}
/* Alles von außen (Speicher, eingefügte Sicherung) läuft hier durch: nur bekannte Felder, alles begrenzt */
function cleanS(x){
  const s=freshS();if(!x||typeof x!=='object'||Array.isArray(x))return s;
  s.cash=num(x.cash,0,1e200,35);s.run=num(x.run,0,1e200,0);s.total=num(x.total,0,1e200,0);
  if(Array.isArray(x.ar))s.ar=AREAS.map((_,i)=>{const a=x.ar[i]||{};return{o:i===0||a.o?1:0,lv:Array.from({length:8},(_,j)=>int(Array.isArray(a.lv)?a.lv[j]:0,0,MAXLV,0))}});
  s.area=int(x.area,0,AREAS.length-1,0);if(!s.ar[s.area].o)s.area=0;
  s.stars=int(x.stars,0,1e9,0);s.seasons=int(x.seasons,0,1e6,0);s.fp=int(x.fp,0,1e6,0);
  for(const k of['e','o','r'])s.res[k]=int(x.res&&x.res[k],0,5,0);
  const used={};
  for(const m of MG){const o=x.mgr&&x.mgr[m.id];if(!o)continue;let as=typeof o.as==='string'&&/^[0-3]-[0-7]$/.test(o.as)?o.as:'';if(as){if(used[as])as='';else used[as]=1}
    s.mgr[m.id]={n:int(o.n,1,99,1),as,e:num(o.e,0,Date.now()+EIN,0),c:num(o.c,0,Date.now()+EINP,0)}}
  if(Array.isArray(x.bo))for(const b of x.bo.slice(0,12))if(b&&BN.includes(b.n)&&!s.bo.some(y=>y.n===b.n))s.bo.push({n:b.n,m:num(b.m,.5,3,1),until:num(b.until,0,Date.now()+90e3,0)});
  for(const k of['ads','pulls','buys','adn','evn'])s[k]=int(x[k],0,1e9,0);
  s.last=num(x.last,0,Date.now(),Date.now());s.born=num(x.born,0,Date.now(),Date.now());s.day=typeof x.day==='string'?x.day.slice(0,20):'';
  s.amt=x.amt===10?10:1;s.eco=x.eco?1:0;return s;
}
let S=freshS();
const teamF=()=>1+(S.res.o>1?.25:0)+(S.res.o>4?.5:0);
const mgOf=(a,i)=>{const k=a+'-'+i;for(const m of MG){const o=S.mgr[m.id];if(o&&o.as===k)return m}return null};
const mgVal=m=>{const o=S.mgr[m.id],n=o?o.n:1;return m.ty==='r'?Math.min(.5,m.b*(1+.25*(n-1))*teamF()):m.b*(1+.5*(n-1))*teamF()};
const mgMult=(a,i)=>{const m=mgOf(a,i);return m&&m.ty!=='r'?1+mgVal(m):1};
const tempo=(a,i)=>{const m=mgOf(a,i);return m&&m.ty==='t'?1+mgVal(m):1};
const einOn=(a,i)=>{const m=mgOf(a,i);return!!m&&(S.mgr[m.id].e||0)>Date.now()};
const starF=()=>1+.03*S.stars;
const resF=()=>1+EINC.slice(0,S.res.e).reduce((a,b)=>a+b,0);
const disc=(a,i)=>{const m=mgOf(a,i);return(1-(S.res.o>0?.05:0)-(S.res.o>2?.1:0))*(m&&m.ty==='r'?1-mgVal(m):1)};
const c0=(a,i)=>10*Math.pow(9,i)*AREAS[a].am, r0=(a,i)=>(i?1.5:2.5)*Math.pow(6.4,i)*AREAS[a].rm;
const rawRate=(a,i,lv)=>lv?r0(a,i)*lv*Math.pow(2,Math.floor(lv/STEP)):0;
/* Grundertrag pro Sekunde ohne Wetter, Tageszeit und Schub */
const baseRate=(a,i,lv)=>rawRate(a,i,lv===undefined?S.ar[a].lv[i]:lv)*mgMult(a,i)*starF()*resF();
const costN=(a,i,n)=>{const l=S.ar[a].lv[i];return c0(a,i)*Math.pow(GROW,l)*(Math.pow(GROW,n)-1)/(GROW-1)*disc(a,i)};
/* „Bis Ausbau“ kauft bis zur nächsten Zehnerstufe */
const amtFor=(a,i)=>{const l=S.ar[a].lv[i];return l>=MAXLV?0:S.amt===10&&l?STEP-l%STEP:1};
const offRate=()=>S.res.r>3?1:S.res.r>0?.75:.5, offMax=()=>(S.res.r>4?24:S.res.r>1?8:4)*3600;
const allBase=()=>{let r=0;S.ar.forEach((x,a)=>{if(x.o)for(let i=0;i<8;i++)r+=baseRate(a,i)});return r};
const starGain=()=>S.run<1e9?0:Math.floor(10*Math.pow(S.run/1e9,.12));
/* Was bringt Stufe lv (die neue Stufe)? */
function whatsNew(a,i,lv){
  const st=AREAS[a].st[i];if(lv===1)return{ty:'neu',t:st.n+' eröffnet'};
  if(lv%STEP===0)return{ty:'stage',t:'Großer Ausbau, Einnahmen ×2'};
  const slot=lv%STEP-1,g=Math.floor(lv/STEP);
  if(slot<1&&g===0)return{ty:'neu',t:st.n};
  if(slot===0)return{ty:'gast',t:'Mehr Gäste'};
  const p=st.p[slot-1];return{ty:'prop',slot:slot-1,t:PROPS[p]+(g?' '+GRADE[g]:'')};
}
/* Grad eines Bauteils (-1 = noch nicht da) bei Stufe lv */
const propGrade=(lv,slot)=>{const need=slot+2;if(lv<need)return -1;return Math.min(4,Math.floor((lv-need)/STEP))};
const stageOf=lv=>lv<1?0:1+Math.floor(lv/STEP);
//#ENDE
