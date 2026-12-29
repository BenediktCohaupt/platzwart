/* ==================== 3. Szene: Welt, Gäste, Wetter, Effekte ==================== */
/* Aufteilung der Welt. Jede Fläche gehört genau einer Sache, damit nichts Falsches übereinander liegt:
   Tor und Zufahrt (x 0 bis 92) | Anlage je 230 breit: Haus, Deko davor und daneben | Wege | Stehplätze in den Lücken zwischen der Deko | Straße */
const WW=1060,WH=484,PY=276,ROAD=466,GX=50,BY=263,FY=430,LX=[104,334,564,794,1024];
const COL=[219,449,679,909],POS=[[219,372],[219,196],[449,196],[449,372],[679,372],[679,196],[909,372],[909,196]];
const SLOT=[[-85,16],[85,16],[-62,43],[62,43],[-24,44],[24,44],[-87,-16],[87,-16]];
/* Hohe Teile kommen nach hinten neben das Haus, flache nach vorn. So verdeckt kein Schirm eine Laterne */
const ORDER=[6,7,0,1,2,3,4,5],SMAP={};
function slotOf(a,i,k){const key=a+'-'+i;let m=SMAP[key];if(!m){const p=AREAS[a].st[i].p;m=SMAP[key]=Array(8);p.map((n,j)=>[PHT[n]||28,j]).sort((x,y)=>y[0]-x[0]||x[1]-y[1]).forEach(([,j],r)=>m[j]=SLOT[ORDER[r]])}return m[k]}
const SPX=[0,-43,43,-84,84]; // Stehplätze: immer dort, wo vorne keine Deko steht
const isFront=i=>POS[i][1]>PY,maxHof=(i,lk)=>isFront(i)?90+lk*3:118+lk*8;
const THEME=[
 {gr:'#8fce6a',gr2:'#7cbf5a',path:'#ecd9ab',tree:'fir',th:[58,80]},
 {gr:'#f3dda3',gr2:'#e2c884',path:'#fbf0cf',tree:'gras',th:[26,38]},
 {gr:'#e8f0fb',gr2:'#c6d5ec',path:'#cfd8e8',tree:'tanne2',th:[58,82]},
 {gr:'#d3cf7c',gr2:'#bdb75f',path:'#f1dfbd',tree:'zyp',th:[60,84]}];
const cv=document.getElementById('cv'),ctx=cv.getContext('2d');
let K=1,DPR=1,OY=0,VW=400,VH=484,QL=2,cam=0,camT=null,sprites=new Map();
function resize(){
  const r=cv.parentNode.getBoundingClientRect();if(!r.width||!r.height)return;DPR=Math.min(QL>1?3:2,devicePixelRatio||1);
  cv.width=Math.round(r.width*DPR);cv.height=Math.round(r.height*DPR);cv.style.width=r.width+'px';cv.style.height=r.height+'px';
  const nk=Math.max(r.height/WH,r.width/WW);sprites.clear();K=nk;VW=r.width/K;VH=r.height/K;OY=VH-WH;clampCam();
}
const clampCam=()=>{cam=Math.max(0,Math.min(WW-VW,cam))};
/* Einmal in Bildschirmauflösung zeichnen, dann nur noch kopieren: scharf und schnell */
function sprite(key,w,up,down,fn){
  let s=sprites.get(key);if(s)return s;const q=K*DPR,c=document.createElement('canvas');c.width=Math.ceil(w*q);c.height=Math.ceil((up+down)*q);
  const o=g;g=c.getContext('2d');g.lineJoin=g.lineCap='round';g.imageSmoothingQuality='high';g.setTransform(q,0,0,q,w/2*q,up*q);fn();g=o;s={c,w,up,h:up+down};
  if(sprites.size>420)sprites.clear();sprites.set(key,s);return s;
}
/* Bild mit Fußpunkt unten Mitte: h oder w gibt die Größe in der Welt vor */
function pic(n,h,w,maxH){const i=im(n);if(!i)return null;let W=w||h*i.naturalWidth/i.naturalHeight,H=W*i.naturalHeight/i.naturalWidth;if(maxH&&H>maxH){W*=maxH/H;H=maxH}const sn=S.area===2&&!NOSNOW.test(n),k='i'+n+(h||w)+'-'+(maxH||0)+(sn?'s':'');const s=sprite(k,W+4,H+3,4,()=>{g.drawImage(i,-W/2,-H,W,H);if(sn)snowCap(i,W,H)});s.k=k;s.n=n;return s}
const put=(s,x,y)=>ctx.drawImage(s.c,x-s.w/2,y-s.up,s.w,s.h);

/* ---------- Tageszeit und Wetter: aus der Uhr berechnet, daher auf jedem Gerät gleich ---------- */
const DAYLEN=300,WLEN=150;
const PH=[['Morgen',0],['Tag',.2],['Abend',.62],['Nacht',.78]];
let forceW=null; // Ereignis kann das Wetter kurz bestimmen
const dayT=()=>(Date.now()/1000%DAYLEN)/DAYLEN;
const phase=()=>{const t=dayT();let p='Morgen';for(const x of PH)if(t>=x[1])p=x[0];return p};
const wAt=k=>{let h=Math.imul(k^0x5bd1e995,0x27d4eb2d);h^=h>>>15;h=Math.imul(h,0x85ebca6b);h=((h^h>>>13)>>>0)/4294967296;return h<.52?'sonne':h<.76?'wolken':'regen'};
const wIdx=()=>Math.floor(Date.now()/1000/WLEN);
const weather=()=>forceW&&forceW.until>Date.now()?forceW.w:S.buys<4?'sonne':wAt(wIdx());
const WN={sonne:'Sonnig',wolken:'Bewölkt',regen:'Regen',sturm:'Sturm'},wName=w=>w==='sonne'&&phase()==='Nacht'?'Klar':S.area===2&&w==='regen'?'Schnee':S.area===2&&w==='sturm'?'Schneesturm':WN[w];
const isNight=()=>{const p=phase();return p==='Abend'||p==='Nacht'};
function envMult(a,i){
  const t=AREAS[a].st[i].t,w=weather(),wet=w==='regen'||w==='sturm',B=x=>has('profi')?1+2*x:1+x;
  if(t==='w'){if(wet)return has('wetter')?1:.7;return w==='sonne'&&!isNight()?B(.3):1}
  if(t==='i')return wet?B(.4):1;if(t==='n')return isNight()?B(.5):1;return 1;
}
/* ---------- Laufender Zustand (wird nicht gespeichert) ---------- */
let prog=Array(8).fill(0),guests=[],cars=[],floats=[],parts=[],drops={},squash={},bubbles=[],blackout=0,shake=0,extraG=0,dogs=[],bus=0;
const boostF=()=>{let m=1;const n=Date.now();for(const b of S.bo)if(b.until>n)m*=b.m;return m};
const liveRate=(a,i)=>baseRate(a,i)*envMult(a,i)*hsF(a)*boostF()*(einOn(a,i)?3:1);
const allLive=()=>{let r=0;S.ar.forEach((x,a)=>{if(x.o)for(let i=0;i<8;i++)if(x.lv[i])r+=liveRate(a,i)});return r};
const areaLv=a=>S.ar[a].lv.reduce((x,y)=>x+y,0);
const earn=v=>{if(!(v>0))return;S.cash=Math.min(1e200,S.cash+v);S.run=Math.min(1e200,S.run+v);S.total=Math.min(1e200,S.total+v)};
const rnd=(a,b)=>a+Math.random()*(b-a);
const vis=x=>x>cam-90&&x<cam+VW+90;
const float=(x,y,t,c,big)=>{if(!openSh()&&floats.length<40)floats.push({x,y,t,c:c||'#fff',big,a:0})};
function burst(x,y,n,cols,sp){if(calm.matches)return;for(let i=0;i<n&&parts.length<260;i++){const a=rnd(0,6.28),v=rnd(.4,1)*(sp||90);parts.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-60,c:pick(cols),l:rnd(.6,1.3),r:rnd(1.6,3.4),g:190,w:Math.random()*6})}}
const CONF=['#ffd166','#ef476f','#06d6a0','#4cc9f0','#b794f6','#fff'];

/* ---------- Gäste ---------- */
const SAY={d:['Hier bleibe ich länger!','So muss Urlaub sein.','Wo gibt es Eis?','Ruhig hier. Perfekt.','Nächstes Jahr wieder!','Hast du den Hering gesehen?'],r:['Zum Glück habe ich den Schirm dabei.','Regen aufs Zeltdach, wie schön.','Ab ins Trockene!'],s:['Endlich Schnee!','Wer baut mit mir einen Schneemann?','Heiße Schokolade wäre jetzt gut.'],n:['Schau mal, die Sterne!','Noch ein Marshmallow?','Psst, die Nachbarn schlafen.']};
function newGuest(x,y,kid,st,sp){
  kid=kid===undefined?Math.random()<.28:kid;const p=kid?pick([2,3]):pick([0,1,4,5,6,7]);
  const o={x,y,s:kid?.78:rnd(.96,1.06),p,ph:rnd(0,6),v:rnd(30,42)*(kid?1.15:1),q:[],w:0,st:st===undefined?-1:st,sp:sp||0,left:2+(Math.random()*4|0),d:1,um:Math.random()*4|0,fd:0};if(st===undefined)next(o);else o.w=rnd(.5,5);return o;
}
const owned=()=>S.ar[S.area].lv.map((l,i)=>l?i:-1).filter(i=>i>=0);
const building=i=>S.q.slice(0,crews()).some(j=>j.a===S.area&&j.i===i);
/* Jeder Stehplatz gehört höchstens einem Gast; wo gebaut wird, arbeitet der Trupp auf dem mittleren */
const freeSp=i=>SPX.map((_,k)=>k).filter(k=>!(k===0&&building(i))&&!guests.some(o=>o.st===i&&o.sp===k));
const lane=(x,tx)=>tx>x?PY+7:PY-1; // rechts gehen vorn, links gehen hinten
const sideL=(i,tx)=>{const c=COL.indexOf(POS[i][0]);return LX[tx>POS[i][0]?c+1:c]};
/* Weg vom jetzigen Platz bis zum Hauptweg, Richtung tx */
function leaveSt(o,tx){if(o.st>=0&&isFront(o.st)){const sx=sideL(o.st,tx)+4;o.q.push([o.x,FY+7],[sx,FY+7],[sx,lane(sx,tx)]);return sx}const y=lane(o.x,tx);o.q.push([o.x,y]);return o.x}
function next(o){
  o.q=[];const own=owned().map(i=>[i,freeSp(i)]).filter(([i,f])=>f.length&&i!==o.st);
  if(o.left--<=0||!owned().length){const x=leaveSt(o,GX);o.q.push([GX-5,lane(x,GX)],[GX-5,446],[-26,446]);o.st=-2;return}
  if(!own.length){if(o.st>=0){o.w=rnd(2,5);return}const x=o.x;o.q.push([GX+5,PY+7],[rnd(200,WW-60),PY+7]);return}
  const w=own.map(([i])=>envMult(S.area,i)+(einOn(S.area,i)?2:0));let r=Math.random()*w.reduce((a,b)=>a+b,0),k=0;while(k<own.length-1&&(r-=w[k])>0)k++;
  const[i,f]=own[k],sp=pick(f),dx=POS[i][0]+SPX[sp];let x=o.x;
  if(o.y>440&&o.st<0){o.q.push([GX+5,446],[GX+5,lane(GX,dx)]);x=GX}else x=leaveSt(o,dx);
  if(isFront(i)){const c=COL.indexOf(POS[i][0]),sx=(x<=LX[c]+20?LX[c]:x>=LX[c+1]-20?LX[c+1]:Math.abs(x-LX[c])<Math.abs(x-LX[c+1])?LX[c]:LX[c+1])-4;o.q.push([sx,lane(x,sx)],[sx,FY+7],[dx,FY+7],[dx,FY])}
  else o.q.push([dx,lane(x,dx)],[dx,BY]);
  o.st=i;o.sp=sp;
}
const wantG=()=>{const own=owned().length,n=own?4+areaLv(S.area)/4:0,w=weather();return Math.min(own*5,Math.min(S.eco?14:28,Math.round(n*(phase()==='Nacht'?.6:1)*(w==='regen'?.75:1)))+Math.min(12,extraG))};
function stepGuest(o,dt){
  if(o.w>0){o.w-=dt;o.ph+=dt*2;if(o.w<=0)next(o);return}
  const t=o.q[0];if(!t){if(o.st===-2){o.gone=1;return}o.w=rnd(3,8);if(Math.random()<.1&&bubbles.length<1)say(o,sayNow(weather()));return}
  const dx=t[0]-o.x,dy=t[1]-o.y,d=Math.hypot(dx,dy);let v=o.v*dt*(weather()==='regen'?1.2:1);
  /* Abstand halten statt ineinander zu laufen */
  if(d>1)for(const p of guests)if(p!==o&&p.w<=0){const ax=(p.x-o.x)*dx/d+(p.y-o.y)*dy/d,ay=Math.abs((p.x-o.x)*dy/d-(p.y-o.y)*dx/d);if(ax>.5&&ax<17+Math.abs(dy/d)*15&&ay<4&&p.q.length){v*=.25;break}}
  if(d<=v){o.x=t[0];o.y=t[1];o.q.shift()}else{o.x+=dx/d*v;o.y+=dy/d*v;if(Math.abs(dx)>1)o.d=dx>0?1:-1}o.ph+=dt*9*(v/dt/36);
  if((S.area===1||S.area===2)&&QL>0&&(o.fd+=v)>7){o.fd=0;tracks.push({x:o.x+(tracks.length%2?1.6:-1.6),y:o.y,l:16});if(tracks.length>170)tracks.shift()}
}
let tracks=[];
const sayNow=w=>pick(w==='regen'||w==='sturm'?(S.area===2?SAY.s:SAY.r):isNight()?SAY.n:SAY.d);
const say=(o,t)=>bubbles.push({o,t,l:3.2});
/* ---------- Fahrzeuge: beschleunigen, bremsen, Abstand halten ---------- */
let carIn=1;const STOP=112,VMAX=210;
function newCar(k){cars.push({x:-110,k:k||pick(['camper','womo','auto','bulli']),st:0,w:0,v:150})}
function stepCars(dt){
  carIn-=dt;const need=wantG()-guests.length;
  if(carIn<=0){if(owned().length&&cars.length<3&&!cars.some(c=>c.x<20)&&(need>0||Math.random()<.4))newCar();carIn=need>6?rnd(3,5):rnd(8,14)}
  for(const c of cars){let max=VMAX;
    if(c.st===0)max=Math.min(max,Math.sqrt(2*150*Math.max(0,STOP-c.x)));
    for(const o of cars)if(o!==c&&o.x>c.x)max=Math.min(max,Math.sqrt(2*150*Math.max(0,o.x-c.x-135)));
    if(c.st===1){c.v=0;c.w-=dt;if(c.n>0&&c.w<1.3){c.n--;c.w=Math.max(c.w,1);if(guests.length<44)guests.push(newGuest(GX+rnd(-6,8),446,c.k==='bus'?false:undefined))}if(c.w<=0)c.st=2}
    else{c.v+=Math.max(-420*dt,Math.min(95*dt,max-c.v));c.x+=c.v*dt;if(c.st===0&&STOP-c.x<1.5){c.st=1;c.w=1.6;c.n=c.k==='bus'?10:2+(Math.random()*2|0)}}
    if(c.v>40&&QL>0&&vis(c.x)&&!calm.matches){const wet=wetA>.35,col=S.area===2?['#fff','#e6effc']:wet?['#d8ecffcc','#b7d6f0cc']:S.area===1?['#ecd49a','#f8e8bf']:null;if(col&&parts.length<230&&Math.random()<c.v/VMAX)parts.push({x:c.x-rnd(20,44),y:ROAD+rnd(6,10),vx:-c.v*rnd(.1,.35),vy:-rnd(20,60),c:pick(col),l:rnd(.3,.7),r:rnd(1.2,2.8),g:150,w:0,o:1})}}
  cars=cars.filter(c=>c.x<WW+130);
}
/* Fertige Baustelle sichtbar machen: Neues fällt von oben auf den Platz */
function showDone(j){
  const i=j.i,[x,y]=POS[i],lv=S.ar[j.a].lv[i],n=whatsNew(j.a,i,lv),now=performance.now(),nm=AREAS[j.a].st[i].n;
  if(j.a!==S.area||openSh()){if(n.ty==='stage'||lv===1)toast(nm+(lv===1?' ist eröffnet':': großer Ausbau fertig'));if(j.a!==S.area)return}
  if(n.ty==='prop')n.slots.forEach((s,k)=>{drops[j.a+'-'+i+'-'+s]=now+k*260;const p=slotOf(j.a,i,s);setTimeout(()=>burst(x+p[0],y+p[1],9,S.area===2?['#fff','#dfe9f8']:['#fff','#e9dfc7'],55),340+k*260)});
  squash[j.a+'-'+i]=now;
  if(n.ty==='stage'||lv===1){burst(x,y-40,46,CONF,150);float(x,y-112,lv===1?nm+' eröffnet':CH[j.ch||'g'].n,'#ffe066',1)}else float(x,y-100,n.t.replace('Eröffnung mit ',''),'#fff');
  if(n.ty==='stage')float(x,y-84,'+1 Forschungspunkt','#9bd8ff');if(j.ad)float(x,y-128,'Neue Bewerbung','#ffc24b');
  haptic(n.ty==='stage'?22:8);
}
function enterArea(){guests=[];cars=[];floats=[];parts=[];bubbles=[];tracks=[];prog=Array(8).fill(0);drops={};squash={};cam=0;camT=null;carIn=.2;dogs=[];sprites.clear();
  const n=Math.min(wantG(),24);for(let k=0;k<n;k++){const F=owned().map(i=>[i,freeSp(i)]).filter(x=>x[1].length);if(!F.length)break;const[i,f]=pick(F),sp=pick(f);guests.push(newGuest(POS[i][0]+SPX[sp],isFront(i)?FY:BY,undefined,i,sp))}}

/* ---------- Himmel ---------- */
const SKY=[[0,'#ffd9b0','#a9d8f0'],[.12,'#bfe8f7','#6fc1ee'],[.55,'#c9ecf8','#62b7ec'],[.66,'#ffb27a','#7c7fc4'],[.76,'#5a4b86','#2b2d5c'],[.84,'#2a3468','#131735'],[.95,'#2a3468','#131735'],[1,'#ffd9b0','#a9d8f0']];
const mix=(a,b,t)=>{const p=h=>[1,3,5].map(i=>parseInt(h.substr(i,2),16)),x=p(a),y=p(b);return'rgb('+x.map((v,i)=>Math.round(v+(y[i]-v)*t)).join()+')'};
const nightA=()=>{const t=dayT();return t<.08?.42*(1-t/.08):t<.62?0:t<.8?.52*(t-.62)/.18:t<.96?.52:.52-.1*(t-.96)/.04};
const clouds=Array.from({length:6},(_,i)=>({x:i*190+30,y:26+i*17%34,s:.6+(i*37%10)/16,f:i%2?-1:1}));
let rainA=0,cloudA=0,wetA=0,SUN={x:200,y:40,sx:.5,moon:0},SK=['#fff','#6fc1ee'];
function drawSky(dt){
  const t=dayT();let i=0;while(i<SKY.length-2&&t>=SKY[i+1][0])i++;const u=(t-SKY[i][0])/(SKY[i+1][0]-SKY[i][0]),gr=ctx.createLinearGradient(0,-OY,0,140);
  SK=[mix(SKY[i][1],SKY[i+1][1],u),mix(SKY[i][2],SKY[i+1][2],u)];gr.addColorStop(0,SK[1]);gr.addColorStop(1,SK[0]);ctx.fillStyle=gr;ctx.fillRect(cam-5,-OY-1,VW+10,150+OY);
  g=ctx;const n=nightA();if(n>.2){ctx.fillStyle='#fff';for(let k=0;k<54;k++){const x=cam+(k*73.7)%VW,y=-OY+(k*41.3)%(96+OY);ctx.globalAlpha=Math.max(0,(n-.2)*3*(.45+.4*Math.sin(performance.now()/700+k)));ctx.fillRect(x,y,k%7?1.4:2.2,k%7?1.4:2.2)}ctx.globalAlpha=1}
  const moon=t>=.76,sx=moon?(t-.76)/.26:(t+.04)/.78,X=cam+VW*(.05+.9*sx),Y=84-Math.sin(Math.max(0,Math.min(1,sx))*3.14)*(56+Math.max(0,OY)*.6);SUN={x:X,y:Y,sx,moon};
  if(moon){const m=pic('mond',28);lightAt(X,Y,70,'#cfdcff',.45);if(m)put(m,X,Y+14)}
  else{const ev=t>.56||t<.1;lightAt(X,Y,ev?150:110,ev?'#ff9a4d':'#ffe9a8',.85);lightAt(X,Y,34,'#fff6d8',1);ctx.beginPath();ctx.arc(X,Y,13,0,7);ctx.fillStyle=ev?'#ffd59a':'#fffbe6';ctx.fill()}
  const w=weather(),wet=w==='regen'||w==='sturm';cloudA+=((w==='sonne'?.2:1)-cloudA)*Math.min(1,dt*.8);rainA+=((wet?1:0)-rainA)*Math.min(1,dt*1.2);wetA+=((wet?1:0)-wetA)*Math.min(1,dt*(wet?.25:.05));
  for(const c of clouds){c.x+=dt*(w==='sturm'?60:6)*c.s;if(c.x>WW+90)c.x=-90;const s=cloudS(wet);if(!s)continue;const k=c.s*(.55+cloudA*.75);ctx.save();ctx.translate(c.x,c.y+22*k-OY*.5);ctx.scale(k*c.f,k);put(s,0,0);ctx.restore()}
}
const glowS=()=>sprite('glow',128,64,64,()=>{const r=g.createRadialGradient(0,0,0,0,0,62);r.addColorStop(0,'#ffcf7acc');r.addColorStop(.4,'#ffb34d55');r.addColorStop(1,'#ffa53a00');g.fillStyle=r;g.fillRect(-64,-64,128,128)});
//LICHT
/* ---------- Ein Bild zeichnen ---------- */
function draw(dt){
  const now=performance.now(),q=K*DPR,a=S.area,A=S.ar[a],off=blackout>Date.now();
  if(camT!==null){const t=Math.max(0,Math.min(WW-VW,camT));if(calm.matches)cam=t;else cam+=(t-cam)*Math.min(1,dt*7);if(Math.abs(t-cam)<.5)camT=null}clampCam();
  let ox=0;if(shake>0&&!calm.matches){shake-=dt;ox=Math.sin(now/28)*2.4*Math.min(1,shake)}
  ctx.setTransform(q,0,0,q,(-cam+ox)*q,OY*q);ctx.lineJoin=ctx.lineCap='round';g=ctx;drawSky(dt);
  const L=sprite('land'+a+(im('h'+a)?1:0),WW,10,WH+4,()=>{g.translate(-WW/2,0);land(a)});ctx.drawImage(L.c,0,-10,WW,WH+14);
  if(QL>0&&a<2)reflect(a,L,now);
  const B=sprite('wald'+a+(im(THEME[a].tree)?1:0),WW,40,WH,()=>{g.translate(-WW/2,0);backTrees(a)});ctx.drawImage(B.c,0,-40,WW,WH+40);
  const G=[];ground(a,now,dt); // G sammelt Schlagschatten, sie liegen immer unter allen Figuren
  /* Bauplätze und Angebote, alles nach Tiefe sortiert */
  const D=[],lights=[],lits=[],act=S.q.slice(0,crews()),tm=Date.now(),nx=A.lv.findIndex((l,i)=>!plan(a,i).l);
  const job=i=>act.find(j=>j.a===a&&j.i===i);
  A.lv.forEach((l,i)=>{const[x,y]=POS[i],J=job(i);if(!vis(x))return;
    if(J){const wy=(isFront(i)?FY:BY)-1;D.push([y+12,()=>{const s=pic('bau',56);if(s)put(s,x-34,y+14)}],[wy,()=>{const w=pic('g8',40);const f=im('w8'),hop=Math.abs(Math.sin(now/130))*3;aoAt(x,wy,20);ctx.save();ctx.translate(x,wy-hop);ctx.rotate(Math.sin(now/130)*.09);ctx.scale(-1,1);if(f)frame8(f,now/110|0,40);else if(w)put(w,0,0);ctx.restore();if(Math.random()<.05)burst(x+rnd(-20,20),y+10,2,['#e9dfc7','#fff'],40)}])}
    if(!l){if(!J){const s=pic('plot',0,78);if(s){ctx.globalAlpha=i===nx?1:.45;put(s,x,y+12);ctx.globalAlpha=1}if(i===nx){const t=AREAS[a].st[i].n;ctx.font='700 11px system-ui,sans-serif';ctx.textAlign='center';const w=ctx.measureText(t).width+14;box(x-w/2,y-64,w,18,6,'#fff8e7',1.4);ctx.fillStyle=OL;ctx.fillText(t,x,y-51)}}return}
    const st=AREAS[a].st[i],lk=lookOf(l),n=bName(a,i,l);
    const s=pic(n,0,(BWX[n]||BW[lk])+(stageOf(l)%2?0:7),maxHof(i,lk));if(s)G.push([s,x,y+4,1.1]);
    D.push([y,()=>{const sq=squash[a+'-'+i];let sy=1,sx=1;if(sq&&now-sq<700){const t=(now-sq)/700,e=Math.exp(-4*t)*Math.cos(t*18);sy=1-.2*e;sx=1+.13*e}if(!s)return;ctx.save();ctx.translate(x,y+4);ctx.scale(sx,sy);put(s,0,0);ctx.restore();alive(st.k,x,y,s.up,now)}]);
    lights.push([x,y-26,1.5]);if(s&&LIT.test(st.k))lits.push([s,x,y+4]);
    for(let k=0;k<8;k++){const gr=propGrade(l,k);if(gr<0)continue;const p=st.p[k],P=slotOf(a,i,k),dt0=now-(drops[a+'-'+i+'-'+k]||-1e9);if(dt0<0)continue;let dy=0;if(dt0<620&&!calm.matches){const t=dt0/360;dy=t<1?-150*(1-t*t):-14*Math.sin((dt0-360)/260*3.14)}
      const s=pic(p,PHT[p]);if(!s)continue;const X=x+P[0],Y=y+P[1];if(dy>-20)G.push([s,X,Y+1,1]);
      D.push([Y,()=>{base(X,Y,gr,s.w*.5);put(s,X,Y+2+dy-(gr>2?5:0));if(gr===4)spark(X,Y-PHT[p],now+k*400)}]);if(p==='lampe'||p==='feuer'||gr===2)lights.push([x+P[0],y+P[1]-(p==='lampe'?20:14),p==='lampe'||p==='feuer'?.8:.55,p==='feuer'])}});
  D.push([440,()=>gate(a)]);
  const wet=rainA>.4&&a!==2;
  for(const o of guests)if(vis(o.x))D.push([o.y,()=>{ctx.save();ctx.translate(o.x,o.y);ctx.scale(o.s*o.d,o.s);const w=o.w<=0;guest(o.p,o.ph,w,wet&&o.s>.85?o.um:-1);ctx.restore()}]);
  for(const o of dogs)D.push([o.y,()=>{ctx.save();ctx.translate(o.x,o.y);ctx.scale(o.d,1);dogP(o.ph);ctx.restore()}]);
  for(const c of cars)D.push([ROAD+8,()=>carDraw(c,now)]);
  castShadows(G);
  D.sort((x,y)=>x[0]-y[0]);for(const d of D)d[1]();
  weatherFx(a,now,dt);
  /* Nacht, Lichter, Lichtkegel und Farbstimmung liegen über der Szene, aber unter allen Anzeigen */
  lightPass(a,now,dt,lights,lits,off);
  /* Baustelle oder laufende Einnahmen je Angebot, dazu wer hier arbeitet */
  A.lv.forEach((l,i)=>{const J=job(i),[x,y]=POS[i],Y=y+7;if(!l&&!J||!vis(x))return;const m=l&&mgOf(a,i),bx=(p,c,h)=>{ctx.beginPath();ctx.roundRect(x-28,Y,56,h,h/2);ctx.fillStyle='#12141ddd';ctx.fill();if(p>.05){ctx.beginPath();ctx.roundRect(x-27,Y+1,54*Math.min(1,p),h-2,h/2-1);ctx.fillStyle=c;ctx.fill()}};
    if(J){const left=Math.max(0,(J.end||tm+J.d)-tm);bx(1-left/J.d,'#ffb347',9);ctx.font='800 11px system-ui,sans-serif';ctx.textAlign='center';ctx.strokeStyle='#1d1828';ctx.lineWidth=3.5;const t=dur(left/1000);ctx.strokeText(t,x,Y-3);ctx.fillStyle='#ffd9a0';ctx.fillText(t,x,Y-3)}else bx(prog[i],einOn(a,i)?'#ffb703':'#a5e65a',6);
    if(m){const p=im('m_'+m.id),e=einOn(a,i),R=e?15+Math.sin(now/90)*1.5:13,X=x+50,Z=y-52;ctx.save();ctx.beginPath();ctx.arc(X,Z,R,0,7);ctx.fillStyle='#2e3a4d';ctx.fill();ctx.save();ctx.clip();if(p)ctx.drawImage(p,X-R,Z-R,R*2,R*2);ctx.restore();ctx.lineWidth=2.6;ctx.strokeStyle=e?'#ffb703':RAR[m.r].c;ctx.stroke();ctx.restore()}});
  /* Teilchen */
  for(const p of parts){p.l-=dt;p.vy+=p.g*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;ctx.globalAlpha=Math.max(0,Math.min(1,p.l*2));ctx.fillStyle=p.c;ctx.save();ctx.translate(p.x,p.y);ctx.rotate(p.w+p.l*5);if(p.o){ctx.beginPath();ctx.arc(0,0,p.r,0,7);ctx.fill()}else ctx.fillRect(-p.r,-p.r*.6,p.r*2,p.r*1.2);ctx.restore()}ctx.globalAlpha=1;parts=parts.filter(p=>p.l>0);
  /* Sprechblasen und Beträge, immer im Bild */
  const txt=(t,x,y,c,f)=>{ctx.font=f;ctx.textAlign='center';const w=ctx.measureText(t).width/2+6;x=Math.max(cam+w,Math.min(cam+VW-w,x));ctx.strokeStyle='#1d1828';ctx.lineWidth=4;ctx.strokeText(t,x,y);ctx.fillStyle=c;ctx.fillText(t,x,y)};
  for(const b of bubbles){b.l-=dt;if(b.o.gone||!vis(b.o.x))continue;ctx.font='600 11px system-ui,sans-serif';const w=ctx.measureText(b.t).width+16,x=Math.max(cam+w/2+4,Math.min(cam+VW-w/2-4,b.o.x)),y=b.o.y-56;ctx.globalAlpha=Math.min(1,b.l*2);box(x-w/2,y-12,w,22,8,'#fff',1.6);poly([b.o.x-4,y+9.4,b.o.x+4,y+9.4,b.o.x,y+16],'#fff',0);ctx.fillStyle=OL;ctx.textAlign='center';ctx.fillText(b.t,x,y+3);ctx.globalAlpha=1}bubbles=bubbles.filter(b=>b.l>0&&!b.o.gone);
  for(const f of floats){f.a+=dt;const L=f.big?2.4:1.5,t=f.a/L;ctx.globalAlpha=t>.7?Math.max(0,(1-t)/.3):1;const s=f.a<.14?.6+f.a/.14*.4:1;ctx.save();ctx.translate(f.x,f.y-t*(f.big?22:30));ctx.scale(s,s);ctx.translate(-f.x,-f.y);txt(f.t,f.x,f.y,f.c,(f.big?'800 17px':'700 13px')+' -apple-system,system-ui,sans-serif');ctx.restore()}ctx.globalAlpha=1;floats=floats.filter(f=>f.a<(f.big?2.4:1.5));
}
/* Aufgewertete Bauteile: Blumen, Lichter, Silber, Gold */
function base(x,y,gr,w){w=Math.min(w,15.5);aoAt(x,y+1,w*2.3);if(gr>2){ell(x,y+1,w+3,6,gr>3?'#c98a14':'#8592a8',1.5);ell(x,y-3,w+3,6,gr>3?'#ffcf4a':'#dbe3ee',1.5)}else if(gr)for(const[d,c]of[[-1,'#ff7aa2'],[-.55,'#fff'],[.6,'#ffd166'],[1.02,'#ff7aa2']]){lin([x+d*w,y+5,x+d*w,y+1],1.4,'#3e8e41');cir(x+d*w,y,gr>1?2.9:2.5,gr>1?'#ffe066':c,1)}}
function spark(x,y,t){const p=(t/1800)%1;if(p>.45)return;const s=5*Math.sin(p/.45*3.14);g=ctx;poly([x,y-s,x+s*.3,y-s*.3,x+s,y,x+s*.3,y+s*.3,x,y+s,x-s*.3,y+s*.3,x-s,y,x-s*.3,y-s*.3],'#fff6c9',1)}
/* Laufstreifen mit 8 Bildern nebeneinander, Höhe h */
const frame8=(i,f,h)=>{const w=i.naturalWidth/8,H=i.naturalHeight,k=h/H;ctx.drawImage(i,(f%8)*w,0,w,H,-w*k/2,-h,w*k,h)};
function guest(p,ph,walk,umb){
  aoAt(0,1,19);const f=im('w'+p);if(walk&&f)frame8(f,Math.floor(ph*.9)%8,40);else{const s=pic('g'+p,40);if(s)put(s,0,1+Math.sin(ph)*.5)}
  if(umb>=0){const u=pic('u'+umb,37);if(u){const b=walk?Math.sin(ph*.9*1.57)*.7:0;ctx.save();ctx.translate(6,-15+b);ctx.rotate(.05);put(u,0,0);ctx.restore()}}
}
function dogP(ph){aoAt(0,1,24);const f=im('w9');if(f)frame8(f,Math.floor(ph)%8,26);else{const s=pic('dog',26);if(s)put(s,0,0)}}
const smoke=(x,y,now,c)=>{for(let k=0;k<3;k++){const t=((now/1700+k/3)%1);ctx.globalAlpha=.5*(1-t);cir(x+Math.sin(t*5+k)*4,y-t*30,2.5+t*5,c||'#fff',0)}ctx.globalAlpha=1};
function alive(k,x,y,h,now){
  g=ctx;const t=now/1000;
  if(k==='grill'||k==='oven'||k==='barrel')smoke(x+8,y-h*.86,now);if(k==='tubs')smoke(x,y-h*.5,now);
  if(k==='light'&&nightA()>.15){const an=t*.9;ctx.save();ctx.globalAlpha=.3;ctx.fillStyle='#fff3b0';for(const o of[0,Math.PI]){const d=Math.cos(an+o),Y=y-h*.8;ctx.beginPath();ctx.moveTo(x,Y);ctx.lineTo(x+d*190,Y-20);ctx.lineTo(x+d*190,Y+26);ctx.fill()}ctx.restore()}
  if(k==='stage'){const p=(t*.7)%1;ctx.fillStyle='#fff';ctx.strokeStyle=OL;ctx.lineWidth=3;ctx.font='700 16px system-ui';ctx.textAlign='center';for(const[c,X,q]of[['♪',24,p],['♫',-26,(p+.5)%1]]){ctx.globalAlpha=1-q;ctx.strokeText(c,x+X+Math.sin(q*6)*5,y-h*.7-q*34);ctx.fillText(c,x+X+Math.sin(q*6)*5,y-h*.7-q*34)}ctx.globalAlpha=1}
}
/* ---------- Schieben und Tippen in der Szene ---------- */
{let d=null,moved=false;
cv.addEventListener('pointerdown',e=>{moved=false;d={x:e.clientX,y:e.clientY,c:cam,m:0,vx:0,t:e.timeStamp};camT=null;try{cv.setPointerCapture(e.pointerId)}catch(_){}});
cv.addEventListener('pointermove',e=>{if(!d)return;const dx=e.clientX-d.x;if(Math.abs(dx)>7)d.m=1,moved=true;if(d.m){const n=d.c-dx/K;d.vx=n-cam;cam=n;clampCam()}});
const up=e=>{if(!d)return;const o=d;d=null;if(o.m)camT=cam+o.vx*9};
/* erst beim click öffnen, sonst trifft derselbe Fingertipp gleich das neue Blatt */
cv.addEventListener('click',e=>{if(moved)return;
  const r=cv.getBoundingClientRect(),x=(e.clientX-r.left)/K+cam,y=(e.clientY-r.top)/K-OY;
  const gu=guests.find(q=>Math.abs(q.x-x)<12&&y<q.y+5&&y>q.y-40);if(gu){bubbles=bubbles.filter(b=>b.o!==gu);const w=weather();say(gu,sayNow(w));return}
  const i=POS.findIndex(p=>Math.abs(p[0]-x)<100&&y<p[1]+50&&y>p[1]-95);if(i>=0)openStation(i)});
cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up)}
