/* ==================== 1. Daten und Regeln (ohne Oberfläche, wird separat getestet) ==================== */
//#LOGIK
const MAXLV=25,STEP=5,GROW=1.3;
/* Bauteile, die beim Ausbauen Stück für Stück dazukommen */
const PROPS={blume:'Blumenkübel',lampe:'Laterne',bank:'Sitzbank',schirm:'Sonnenschirm',stuhl:'Liegestuhl',schild:'Wegweiser',fahne:'Fahne',busch:'Strauch',
  feuer:'Feuerschale',kiste:'Getränkekisten',brett:'Surfbrett',grill:'Grill',rad:'Fahrrad',zwerg:'Gartenzwerg',tisch:'Picknicktisch',fass:'Holzfass',
  ski:'Skier',baum:'Bäumchen',korb:'Mülleimer',boot:'Kanu',ring:'Schwimmring',anker:'Anker',kuh:'Kuh',katze:'Platzkatze',schneemann:'Schneemann',schlitten:'Schlitten',holz:'Brennholz'};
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
 {name:'Alpental',sub:'Schnee, Gipfel und klare Luft',cost:0,am:0,rm:0,st:[
  ST('Bergzelte','tents',{c:['#f25f5c','#f7b267','#70c1b3']},'d','feuer schild lampe bank baum fahne kiste zwerg'),
  ST('Käserei','hut',{wall:'#e9c891',roof:'#7a4b2b',aw:'#f2c14e',icon:'kaese'},'i','fass kiste holz bank schneemann lampe schild schlitten'),
  ST('Kletterwand','climb',{},'d','bank kiste schild baum fahne schneemann korb lampe'),
  ST('Rodelbahn','rodel',{},'w','schlitten bank baum fahne schild korb kiste lampe'),
  ST('Hot Tubs','tubs',{},'n','lampe stuhl holz fass feuer bank baum schild'),
  ST('Bergschule','hut',{wall:'#d8e2dc',roof:'#b23a48',aw:'#e56b6f',icon:'berg'},'i','ski ski bank schild rad fahne baum lampe'),
  ST('Panoramahütte','hut',{wall:'#b97a45',roof:'#5c3a21',aw:'#c9e4ca',icon:'glas',big:1},'d','tisch feuer holz fass tisch lampe fahne katze'),
  ST('Seilbahn','cable',{},'d','ski schild bank baum fahne lampe korb schneemann')]},
 {name:'Toskana',sub:'Zypressen, Wein und warme Nächte',cost:0,am:0,rm:0,st:[
  ST('Olivenhain-Plätze','campers',{c:['#fff8e7','#f6e7cb','#ffffff'],s:'#c8553d'},'d','baum stuhl tisch rad blume schirm lampe katze'),
  ST('Eisdiele','hut',{wall:'#ffe0e9',roof:'#e07a9b',aw:'#9ad1d4',icon:'eis'},'w','tisch schirm blume bank korb rad lampe fahne'),
  ST('Pool','pool',{},'w','stuhl schirm ring stuhl blume schirm lampe ring'),
  ST('Pizzaofen','oven',{},'n','tisch fass kiste lampe tisch blume schirm katze'),
  ST('Rollerverleih','hut',{wall:'#cfe8cf',roof:'#d98e04',aw:'#f6bd60',icon:'rad'},'d','rad rad schild blume rad bank fahne lampe'),
  ST('Weinkeller','hut',{wall:'#e8c39e',roof:'#a4452c',aw:'#7b2d43',icon:'traube',big:1},'i','fass fass tisch kiste blume lampe fass busch'),
  ST('Glamping-Kuppeln','domes',{},'d','stuhl blume lampe feuer schirm baum bank fahne'),
  ST('Amphitheater','stage',{c:'#d1495b',stone:1},'n','lampe bank fahne blume feuer bank kiste baum')]}];
/* Preis- und Ertragsfaktoren je Gebiet. Die Gebiete überlappen: Ein neues Gebiet beginnt etwa dort, wo das alte noch mithält */
[[0,1,1],[4e7,4e5,9e3],[4e13,3e11,5e8],[6e19,3e17,4e13]].forEach((x,i)=>{AREAS[i].cost=x[0];AREAS[i].am=x[1];AREAS[i].rm=x[2]});
/* Jedes Gebiet hilft allen anderen: v je großem Ausbau in diesem Gebiet (höchstens 40) */
const HELP=[{n:'Stammgäste',d:'Einnahmen in allen Gebieten',v:.05},{n:'Nordische Ruhe',d:'kürzere Bauzeit überall',v:.01},{n:'Bergluft',d:'stärkeres Team überall',v:.02},{n:'Dolce Vita',d:'mehr Wirkung deiner Sterne',v:.02}];
const CYC=[3,4,5,6,7,9,11,13];
/* Entscheidung beim großen Ausbau: h = Faktor hier, g = Plus für alle Angebote des Gebiets, k = Rabatt auf die nächsten Stufen */
const CH={g:{n:'Mehr Plätze',h:2.4,d:'Bringt am meisten an diesem Ort.'},r:{n:'Besserer Ruf',h:1.6,g:.1,d:'Zieht Gäste an, von denen alle Angebote im Gebiet leben.'},k:{n:'Clever geplant',h:1.8,k:.35,d:'Die nächsten 5 Stufen hier kosten 35 % weniger und sind doppelt so schnell gebaut.'}};
/* Welche zwei Möglichkeiten stehen beim n-ten Ausbau zur Wahl? */
const pairOf=n=>n%2?['g','r']:['g','k'];

const RAR=[{n:'Gewöhnlich',c:'#a8b0bd',p:.6},{n:'Selten',c:'#5bb0ff',p:.28},{n:'Episch',c:'#c08bff',p:.1},{n:'Legendär',c:'#ffc24b',p:.02}];
/* ty: e = Ertrag, t = Tempo, r = Bauleitung (günstiger und schneller bauen). sp: Lieblingsort, dort wirkt die Person anderthalbfach */
const MG=[
 {id:'uwe',n:'Uwe',r:0,ty:'t',b:.5,sp:'d',s:'Steht um fünf auf',j:'Früher Postbote',f:'Kennt jeden Hering beim Namen'},
 {id:'gitte',n:'Gitte',r:0,ty:'e',b:.5,sp:'i',s:'Kennt jeden Stammgast',j:'Früher Bäckerin',f:'Verteilt heimlich Kekse'},
 {id:'malik',n:'Malik',r:0,ty:'r',b:.1,sp:'d',s:'Repariert einfach alles',j:'Früher Schiffsmechaniker',f:'Wirft nie eine Schraube weg'},
 {id:'ronja',n:'Ronja',r:0,ty:'t',b:.6,sp:'w',s:'Mäht im Laufschritt',j:'Früher Rettungsschwimmerin',f:'Schwimmt vor dem Frühstück'},
 {id:'enzo',n:'Enzo',r:1,ty:'e',b:1,sp:'w',s:'Verkauft Eis im Regen',j:'Früher Eisfahrer',f:'Singt beim Kassieren'},
 {id:'aylin',n:'Aylin',r:1,ty:'t',b:1,sp:'i',s:'Plant auf die Minute',j:'Früher Fluglotsin',f:'Hat für alles eine Liste'},
 {id:'knut',n:'Knut',r:1,ty:'r',b:.18,sp:'w',s:'Handelt jeden Preis runter',j:'Früher Kapitän',f:'Erzählt immer dieselbe Sturmgeschichte'},
 {id:'mei',n:'Mei',r:1,ty:'e',b:1.2,sp:'d',s:'Macht jeden Platz schöner',j:'Früher Floristin',f:'Redet mit den Pflanzen'},
 {id:'viktor',n:'Viktor',r:2,ty:'e',b:2.5,sp:'i',s:'Hebt jedes Haus auf fünf Sterne',j:'Früher Hoteldirektor',f:'Bügelt sogar Zeltplanen'},
 {id:'zola',n:'Zola',r:2,ty:'t',b:2.5,sp:'n',s:'Lässt abends die Musik spielen',j:'Früher DJ auf Festivals',f:'Schläft nie vor drei'},
 {id:'berta',n:'Berta',r:2,ty:'r',b:.3,sp:'i',s:'Erfindet die Werkzeuge selbst',j:'Früher Brückenbauerin',f:'Ihr Toaster hat Bluetooth'},
 {id:'fuchs',n:'Direktor Fuchs',r:3,ty:'e',b:7,sp:'n',s:'Legende der Campingwelt',j:'Früher? Das weiß niemand',f:'Taucht nur bei Vollmond auf'}];
const mgById=Object.fromEntries(MG.map(m=>[m.id,m]));

/* Forschungsbaum: Jeder Knoten braucht einen seiner Vorgänger (v). x = Spalte 0 bis 3, y = Ebene */
const JE=.1; // jede Forschung bringt zusätzlich +10 % Einnahmen
const TREE=[
 {k:'start',n:'Platzordnung',x:1.5,y:0,c:1,v:[],e:'Einnahmen +25 %'},
 {k:'kolonne',n:'Baukolonne',x:.5,y:1,c:3,v:['start'],e:'Bauzeit −25 %',w:'Weg des Bauens'},
 {k:'nacht',n:'Nachtwache',x:2.5,y:1,c:3,v:['start'],e:'Abwesend 75 % statt 50 %',w:'Weg der Ruhe'},
 {k:'trupp2',n:'Zweiter Trupp',x:0,y:2,c:6,v:['kolonne'],e:'Zwei Baustellen gleichzeitig'},
 {k:'einkauf',n:'Großeinkauf',x:1,y:2,c:6,v:['kolonne'],e:'Ausbau 15 % günstiger'},
 {k:'dauer',n:'Dauerbucher',x:2,y:2,c:6,v:['nacht'],e:'Abwesend 8 statt 4 h'},
 {k:'wetter',n:'Wetterfest',x:3,y:2,c:6,v:['nacht'],e:'Regen senkt nichts mehr'},
 {k:'plan',n:'Bauplan',x:0,y:3,c:10,v:['trupp2'],e:'Warteschlange +2 Plätze'},
 {k:'team',n:'Teamgeist',x:1,y:3,c:10,v:['einkauf'],e:'Team wirkt 50 % stärker'},
 {k:'selbst',n:'Selbstläufer',x:2,y:3,c:10,v:['dauer'],e:'Abwesend 100 %'},
 {k:'profi',n:'Wetterprofi',x:3,y:3,c:10,v:['wetter'],e:'Wetter- und Abendbonus doppelt'},
 {k:'trupp3',n:'Dritter Trupp',x:.5,y:4,c:18,v:['plan','team'],e:'Drei Baustellen gleichzeitig'},
 {k:'winter',n:'Winterquartier',x:2.5,y:4,c:18,v:['selbst','profi'],e:'Abwesend bis zu 24 h'},
 {k:'krone',n:'Kultplatz',x:1.5,y:5,c:28,v:['trupp3','winter'],e:'Einnahmen ×2'}];
const node=Object.fromEntries(TREE.map(t=>[t.k,t]));
const has=k=>S.res.includes(k);
const canRes=t=>!has(t.k)&&(!t.v.length||t.v.some(has));

/* Einsatz einer Person: 20 s dreifach, dann 2 min Pause. BN: erlaubte Namen laufender Schübe */
const EIN=20e3,EINP=120e3,BN=['Reisegruppe','Sturmschäden','Kein Strom','Neue Leitungen','Guter Bericht','Waschbär-Show','Party','Lagerfeuerabend','Aushilfe'];
const num=(v,a,b,d)=>{v=Number(v);return Number.isFinite(v)?Math.min(b,Math.max(a,v)):d};
const int=(v,a,b,d)=>Math.floor(num(v,a,b,d));
function freshS(){return{v:2,cash:30,run:0,total:0,area:0,ar:AREAS.map((_,i)=>({o:i===0?1:0,lv:Array(8).fill(0),ch:Array(8).fill('')})),q:[],stars:0,seasons:0,fp:0,res:[],mgr:{},ads:0,pend:[],pulls:0,buys:0,adn:0,last:Date.now(),day:'',eco:0,evn:0,bo:[],born:Date.now()}}
/* Stand der ersten Fassung übernehmen: 50 kleine Stufen wurden 25 große, Forschungspunkte gibt es zurück */
function fromV1(x){
  const old=[2,5,10,20,35],y={...x,v:2,q:[],res:[],pend:[]};let fp=Number(x.fp)||0;
  if(x.res&&typeof x.res==='object')for(const k of['e','o','r'])fp+=old.slice(0,Number(x.res[k])||0).reduce((a,b)=>a+b,0);
  y.fp=Math.min(60,fp);y.cash=Math.min(Number(x.cash)||0,2e5);y.run=Math.min(Number(x.run)||0,1e8);
  if(Array.isArray(x.ar))y.ar=x.ar.map(a=>a?{o:a.o,lv:Array.isArray(a.lv)?a.lv.map(l=>Math.ceil((Number(l)||0)/2)):[]}:a);
  return y;
}
/* Alles von außen (Speicher, eingefügte Sicherung) läuft hier durch: nur bekannte Felder, alles begrenzt */
function cleanS(x){
  const s=freshS();if(!x||typeof x!=='object'||Array.isArray(x))return s;if(x.v===1)x=fromV1(x);
  s.cash=num(x.cash,0,1e200,30);s.run=num(x.run,0,1e200,0);s.total=num(x.total,0,1e200,0);
  if(Array.isArray(x.ar))s.ar=AREAS.map((_,i)=>{const a=x.ar[i]||{},lv=Array.from({length:8},(_,j)=>int(Array.isArray(a.lv)?a.lv[j]:0,0,MAXLV,0));
    return{o:i===0||a.o?1:0,lv,ch:lv.map((l,j)=>{const c=Array.isArray(a.ch)&&typeof a.ch[j]==='string'?a.ch[j].replace(/[^grk]/g,''):'';return(c+'ggggg').slice(0,Math.floor(l/STEP))})}});
  s.area=int(x.area,0,AREAS.length-1,0);if(!s.ar[s.area].o)s.area=0;
  s.stars=int(x.stars,0,1e9,0);s.seasons=int(x.seasons,0,1e6,0);s.fp=int(x.fp,0,1e6,0);
  if(Array.isArray(x.res))for(let k=0;k<6;k++)for(const t of TREE)if(x.res.includes(t.k)&&!s.res.includes(t.k)&&(!t.v.length||t.v.some(v=>s.res.includes(v))))s.res.push(t.k);
  const used={},now=Date.now();
  for(const m of MG){const o=x.mgr&&x.mgr[m.id];if(!o)continue;let as=typeof o.as==='string'&&/^[0-3]-[0-7]$/.test(o.as)?o.as:'';if(as){if(used[as])as='';else used[as]=1}
    s.mgr[m.id]={n:int(o.n,1,99,1),as,e:num(o.e,0,now+EIN,0),c:num(o.c,0,now+EINP,0)}}
  if(Array.isArray(x.bo))for(const b of x.bo.slice(0,12))if(b&&BN.includes(b.n)&&!s.bo.some(y=>y.n===b.n))s.bo.push({n:b.n,m:num(b.m,.5,3,1),until:num(b.until,0,now+90e3,0)});
  if(Array.isArray(x.pend))s.pend=x.pend.filter(k=>mgById[k]).slice(0,2);
  /* Baustellen: nur in eröffneten Gebieten und nur, wenn die Stufe wirklich als Nächstes dran ist */
  if(Array.isArray(x.q))for(const j of x.q.slice(0,8)){if(!j)continue;const a=int(j.a,0,3,-1),i=int(j.i,0,7,-1);if(a<0||i<0||!s.ar[a].o)continue;const l=s.ar[a].lv[i]+s.q.filter(z=>z.a===a&&z.i===i).length;if(l>=MAXLV)continue;
    const d=num(j.d,500,36e5,5e3);s.q.push({a,i,d,ch:(l+1)%STEP===0?(CH[j.ch]?j.ch:'g'):'',end:num(j.end,0,now+d,0)})}
  for(const k of['ads','pulls','buys','adn','evn'])s[k]=int(x[k],0,1e9,0);
  s.last=num(x.last,0,now,now);s.born=num(x.born,0,now,now);s.day=typeof x.day==='string'?x.day.slice(0,20):'';s.eco=x.eco?1:0;return s;
}
let S=freshS();
/* ---------- Boni, die ein Gebiet allen gibt ---------- */
const stagesOf=a=>S.ar[a].ch.reduce((n,c)=>n+c.length,0);
const helpV=a=>S.ar[a].o?stagesOf(a)*HELP[a].v:0;
/* Hochsaison wandert alle 10 Minuten durch die eröffneten Gebiete */
const HSL=600e3,hsArea=()=>{const o=S.ar.map((x,a)=>x.o?a:-1).filter(a=>a>=0);return o.length<2?-1:o[Math.floor(Date.now()/HSL)%o.length]},hsF=a=>hsArea()===a?2:1;
const teamF=()=>(has('team')?1.5:1)*(1+helpV(2));
const mgOf=(a,i)=>{const k=a+'-'+i;for(const m of MG){const o=S.mgr[m.id];if(o&&o.as===k)return m}return null};
const likes=(m,a,i)=>AREAS[a].st[i].t===m.sp;
/* Wirkung einer Person an einem Ort (ohne Ort: Grundwert) */
const mgVal=(m,a,i,lv)=>{const o=S.mgr[m.id],n=lv||(o?o.n:1),f=(a!==undefined&&likes(m,a,i)?1.5:1)*teamF();return m.ty==='r'?Math.min(.6,m.b*(1+.25*(n-1))*f):m.b*(1+.5*(n-1))*f};
const mgMultOf=(m,a,i,lv)=>m&&m.ty!=='r'?1+mgVal(m,a,i,lv):1;
const mgMult=(a,i)=>mgMultOf(mgOf(a,i),a,i);
const tempo=(a,i)=>{const m=mgOf(a,i);return m&&m.ty==='t'?1+mgVal(m,a,i):1};
const einOn=(a,i)=>{const m=mgOf(a,i);return!!m&&(S.mgr[m.id].e||0)>Date.now()};
const starF=()=>1+.03*S.stars*(1+helpV(3));
const resF=()=>(1+(has('start')?.25:0)+JE*S.res.length)*(has('krone')?2:1);
const globF=()=>starF()*resF()*(1+helpV(0));
const areaF=a=>1+S.ar[a].ch.reduce((n,c)=>n+(c.split('r').length-1),0)*CH.r.g;
/* Stufe und Entscheidungen einschließlich laufender Baustellen */
const plan=(a,i)=>{let l=S.ar[a].lv[i],ch=S.ar[a].ch[i];for(const j of S.q)if(j.a===a&&j.i===i){l++;ch+=j.ch}return{l,ch}};
const cheap=(l,ch)=>l>=STEP&&ch[Math.floor(l/STEP)-1]==='k';
const disc=(a,i)=>{const m=mgOf(a,i);return(has('einkauf')?.85:1)*(m&&m.ty==='r'?1-mgVal(m,a,i):1)};
const c0=(a,i)=>14*Math.pow(6.6,i)*AREAS[a].am, r0=(a,i)=>(i?.8:1.1)*Math.pow(4.7,i)*AREAS[a].rm;
const chF=ch=>{let m=1;for(const c of ch)m*=CH[c].h;return m};
const rawRate=(a,i,l,ch)=>l?r0(a,i)*l*chF(ch):0;
/* Grundertrag pro Sekunde ohne Wetter, Tageszeit und Schub */
const baseRate=(a,i,l,ch)=>rawRate(a,i,l===undefined?S.ar[a].lv[i]:l,ch===undefined?S.ar[a].ch[i]:ch)*mgMult(a,i)*globF()*areaF(a);
const cost=(a,i)=>{const p=plan(a,i);return c0(a,i)*Math.pow(GROW,p.l)*(p.l===0?1:(p.l+1)%STEP===0?2.2:1)*(cheap(p.l,p.ch)?1-CH.k.k:1)*disc(a,i)};
/* Bauzeit in Millisekunden */
const buildMs=(a,i)=>{const p=plan(a,i),n=p.l+1,m=mgOf(a,i),st=n%STEP===0;let s=p.l===0?8+i*8:st?30+n*6+i*6:8+n*2+i*2;s*=1+a*.5;
  s*=(has('kolonne')?.75:1)*(1-helpV(1))*(cheap(p.l,p.ch)?.5:1)*(m&&m.ty==='r'?1-mgVal(m,a,i):1);return Math.round(s*1000)};
const crews=()=>1+(has('trupp2')?1:0)+(has('trupp3')?1:0), slots=()=>crews()+1+(has('plan')?2:0);
const offRate=()=>has('selbst')?1:has('nacht')?.75:.5, offMax=()=>(has('winter')?24:has('dauer')?8:4)*3600;
const allBase=()=>{let r=0;S.ar.forEach((x,a)=>{if(x.o)for(let i=0;i<8;i++)r+=baseRate(a,i)});return r};
const starGain=()=>S.run<2e7?0:Math.floor(5*Math.pow(S.run/2e7,.12));
const isStage=l=>l>0&&l%STEP===0;
/* Was stellt Stufe lv auf den Platz? */
function whatsNew(a,i,lv){
  const st=AREAS[a].st[i];if(isStage(lv))return{ty:'stage',t:'Großer Ausbau: Du entscheidest'};
  const o=lv%STEP-1,g=Math.floor(lv/STEP),t=[o*2,o*2+1].map(s=>PROPS[st.p[s]]).join(' und ');
  return{ty:'prop',slots:[o*2,o*2+1],t:(lv===1?'Eröffnung mit ':'')+t+(g?' '+GRADE[g]:'')};
}
/* Grad eines Bauteils (-1 = noch nicht da) bei Stufe lv */
const propGrade=(lv,slot)=>{const need=Math.floor(slot/2)+1;if(lv<need)return -1;return Math.min(4,Math.floor((lv-need)/STEP))};
const stageOf=lv=>lv<1?0:1+Math.floor(lv/STEP);
/* Fertige Baustellen übernehmen; gibt die fertigen Aufträge zurück. seg(sek) wird für jede Zeitspanne dazwischen aufgerufen */
function runQueue(now,seg,from){
  const done=[];let t=from===undefined?now:from;
  for(let k=0;k<20;k++){
    S.q.forEach((j,n)=>{if(n<crews()&&!j.end)j.end=t+j.d});
    let b=-1;S.q.forEach((j,n)=>{if(j.end&&(b<0||j.end<S.q[b].end))b=n});
    if(b<0||S.q[b].end>now)break;const j=S.q.splice(b,1)[0];if(j.end>t){seg&&seg((j.end-t)/1000);t=j.end}
    const A=S.ar[j.a];if(A.lv[j.i]<MAXLV){A.lv[j.i]++;if(isStage(A.lv[j.i])){A.ch[j.i]+=j.ch||'g';S.fp++}S.buys++;S.adn++;while(S.adn>=8){S.adn-=8;S.ads++;j.ad=1}done.push(j)}
  }
  if(seg&&now>t)seg((now-t)/1000);return done;
}
//#ENDE
