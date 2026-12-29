// Balancetest: kauft immer das Angebot mit der kürzesten Amortisation
const fs=require('fs');const code=fs.readFileSync(__dirname+'/1-logik.js','utf8').match(/\/\/#LOGIK([\s\S]*)\/\/#ENDE/)[1];
eval(code+`
let t=0;const T=s=>s<3600?(s/60).toFixed(1)+' min':(s/3600).toFixed(1)+' h';
function run(limit){let t=0,mile={},buys=0,maxgap=0;while(t<limit){let best=null;
 S.ar.forEach((x,a)=>{if(!x.o){if(a>0&&S.ar[a-1].o&&!best0)var z=1;return}for(let i=0;i<8;i++){const l=x.lv[i];if(l>=50)continue;if(i>0&&!x.lv[i-1])continue;const c=costN(a,i,1);const g=baseRate(a,i,l+1)*((l+1)%10>=7?1.6:1)-baseRate(a,i);const r=allBase();const w=c/g+Math.max(0,c-S.cash)/Math.max(r,.01);if(!best||w<best.w)best={a,i,c,w}}});
 const na=S.ar.findIndex(x=>!x.o);if(na>0&&AREAS[na].cost<=(best?best.c*30:Infinity)){const c=AREAS[na].cost;if(!best||S.cash+allBase()*600>c)best={a:na,i:-1,c,w:0}}
 if(!best)break;const r=allBase();const wait=Math.max(0,best.c-S.cash)/Math.max(r,1e-9);if(r==0&&wait>0)break;if(t<3600)maxgap=Math.max(maxgap,wait);t+=wait+.8;S.cash+=r*(wait+.8);S.run+=r*(wait+.8);S.cash-=best.c;
 if(best.i<0){S.ar[best.a].o=1;mile['Gebiet '+(best.a+1)]=T(t)+' (Sterne '+starGain()+')'}else{const l=++S.ar[best.a].lv[best.i];buys++;if(l%10==0)S.fp++;if(l==1&&(best.a==0||best.i==7))mile[best.a+':'+best.i]=T(t)}}
 console.log(mile,'Käufe',buys,'längste Pause 1. h',maxgap.toFixed(0)+' s','FP',S.fp,'Sterne',starGain(),'run',S.run.toExponential(1),T(t))}
var best0=null;
run(3600*4);
for(let k=0;k<3;k++){const g=starGain(),fp=S.fp,res=S.res;S=freshS();S.stars=(globalThis.G=(globalThis.G||0)+g);S.res=res;S.fp=fp;for(let z=0;z<9;z++){const b=['e','o','r'].sort((x,y)=>S.res[x]-S.res[y])[0];const c=RCOST[S.res[b]];if(c<=S.fp){S.fp-=c;S.res[b]++}}console.log('--- Saison',k+2,'Sterne',S.stars,JSON.stringify(S.res));run(3600*4)}
`);
