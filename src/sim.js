// Balancetest: aufmerksames Spiel, immer die kürzeste Amortisation, ein Klick je Baustelle
const fs=require('fs');const code=fs.readFileSync(__dirname+'/1-logik.js','utf8').match(/\/\/#LOGIK([\s\S]*)\/\/#ENDE/)[1];
eval(code+`
const T=s=>s<5400?(s/60).toFixed(0)+' min':(s/3600).toFixed(1)+' h';const ORD=['start','kolonne','trupp2','einkauf','team','nacht','trupp3','dauer','selbst','krone','plan','wetter','winter','profi'];
let clock=1.8e12;Date.now=()=>clock;
function run(h){const t0=clock,mile={};let last=clock,gaps=[],n0=S.buys;while(clock-t0<h*3600e3){
  for(const k of ORD)if(!has(k)&&canRes(node[k])){if(S.fp>=node[k].c){S.fp-=node[k].c;S.res.push(k);mile['F:'+k]=T((clock-t0)/1000)}break}
  const na=S.ar.findIndex(x=>!x.o);if(na>0&&S.cash>=AREAS[na].cost){S.cash-=AREAS[na].cost;S.ar[na].o=1;mile['Gebiet '+(na+1)]=T((clock-t0)/1000)+' (Sterne '+starGain()+')'}
  if(S.q.length<crews()){let b=null;S.ar.forEach((x,a)=>{if(!x.o)return;for(let i=0;i<8;i++){const p=plan(a,i);if(p.l>=25||(p.l===0&&i&&!plan(a,i-1).l))continue;const c=cost(a,i),up=p.l-p.l%5+5,ch=p.ch+'g';const gain=p.l?(baseRate(a,i,up,ch)-baseRate(a,i,p.l,p.ch))/(up-p.l):baseRate(a,i,1,'')*3;const w=c/gain+Math.max(0,c-S.cash)/Math.max(allBase(),1);if(!b||w<b.w)b={a,i,c,w,p}}});
   if(b&&S.cash>=b.c){S.cash-=b.c;S.q.push({a:b.a,i:b.i,d:buildMs(b.a,b.i),ch:(b.p.l+1)%5===0?'g':'',end:0});gaps.push((clock-last)/1000);last=clock;if(b.p.l===0&&b.i>0)mile[b.a+':'+b.i]=T((clock-t0)/1000)}}
  clock+=1000;const r=allBase();S.cash+=r;S.run+=r;runQueue(clock)}
  const q=(a,p)=>a.slice().sort((x,y)=>x-y)[Math.floor(a.length*p)];console.log(JSON.stringify(mile),'| Käufe',S.buys-n0,'| Abstand 1. Viertel Median',q(gaps.slice(0,gaps.length/4|0),.5),'gesamt Median',q(gaps,.5),'90%',q(gaps,.9),'| Sterne',starGain(),'run',S.run.toExponential(1),'Stufen',S.ar.map(x=>x.lv.join(',')).join(' / '))}
run(6);for(let k=0;k<2;k++){const g=starGain(),o=S;S=freshS();S.stars=o.stars+g;S.res=o.res;S.fp=o.fp;console.log('--- neue Saison, Sterne',S.stars);run(6)}
`);
