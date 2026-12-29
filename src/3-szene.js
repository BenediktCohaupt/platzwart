/* ==================== 3. Szene: Welt, Gäste, Wetter, Effekte ==================== */
const WW=900,WH=440,PY=268,ROAD=424;
const POS=[[142,350],[120,210],[326,210],[356,350],[572,350],[540,210],[786,350],[764,210]];
const SLOT=[[-70,8],[70,8],[-48,25],[48,25],[-22,33],[24,33],[-79,-15],[79,-15]];
const THEME=[
 {gr:'#8fce6a',gr2:'#7cbf5a',path:'#ecd9ab',tree:'fir',th:[58,80]},
 {gr:'#f3dda3',gr2:'#e2c884',path:'#fbf0cf',tree:'gras',th:[26,38]},
 {gr:'#9ed27c',gr2:'#86c069',path:'#e5d8c0',tree:'fir',th:[58,80]},
 {gr:'#d3cf7c',gr2:'#bdb75f',path:'#f1dfbd',tree:'zyp',th:[60,84]}];
const cv=document.getElementById('cv'),ctx=cv.getContext('2d');
let K=1,DPR=1,OY=0,VW=400,VH=440,cam=0,camT=null,sprites=new Map();
function resize(){
  const r=cv.parentNode.getBoundingClientRect();if(!r.width||!r.height)return;DPR=Math.min(3,devicePixelRatio||1);
  cv.width=Math.round(r.width*DPR);cv.height=Math.round(r.height*DPR);cv.style.width=r.width+'px';cv.style.height=r.height+'px';
  const nk=Math.max(r.height/WH,r.width/WW);if(nk!==K||!sprites.size)sprites.clear();K=nk;VW=r.width/K;VH=r.height/K;OY=VH-WH;clampCam();
}
const clampCam=()=>{cam=Math.max(0,Math.min(WW-VW,cam))};
/* Einmal in Bildschirmauflösung zeichnen, dann nur noch kopieren: scharf und schnell */
function sprite(key,w,up,down,fn){
  let s=sprites.get(key);if(s)return s;const q=K*DPR,c=document.createElement('canvas');c.width=Math.ceil(w*q);c.height=Math.ceil((up+down)*q);
  const o=g;g=c.getContext('2d');g.lineJoin=g.lineCap='round';g.imageSmoothingQuality='high';g.setTransform(q,0,0,q,w/2*q,up*q);fn();g=o;s={c,w,up,h:up+down};
  if(sprites.size>420)sprites.clear();sprites.set(key,s);return s;
}
/* Bild mit Fußpunkt unten Mitte: h oder w gibt die Größe in der Welt vor */
function pic(n,h,w,maxH){const i=im(n);if(!i)return null;let W=w||h*i.naturalWidth/i.naturalHeight,H=W*i.naturalHeight/i.naturalWidth;if(maxH&&H>maxH){W*=maxH/H;H=maxH}return sprite('i'+n+(h||w),W+4,H+2,4,()=>g.drawImage(i,-W/2,-H,W,H))}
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
const WN={sonne:'Sonnig',wolken:'Bewölkt',regen:'Regen',sturm:'Sturm'};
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
const SAY={d:['Hier bleibe ich länger!','So muss Urlaub sein.','Wo gibt es Eis?','Ruhig hier. Perfekt.','Nächstes Jahr wieder!','Hast du den Hering gesehen?'],r:['Zum Glück habe ich den Schirm dabei.','Regen aufs Zeltdach, wie schön.','Ab ins Trockene!'],n:['Schau mal, die Sterne!','Noch ein Marshmallow?','Psst, die Nachbarn schlafen.']};
function newGuest(x,y,kid){
  kid=kid===undefined?Math.random()<.28:kid;
  const p=kid?pick([2,3]):pick([0,1,4,5,6,7]);
  const q={x,y,s:kid?.78:rnd(.96,1.06),p,ph:rnd(0,6),v:rnd(30,44)*(kid?1.2:1),q:[],w:0,st:-1,left:2+(Math.random()*4|0),d:1,py:PY+rnd(-9,9),say:null};next(q);return q;
}
const owned=()=>S.ar[S.area].lv.map((l,i)=>l?i:-1).filter(i=>i>=0);
const sideX=(i,tx)=>POS[i][0]+(tx>POS[i][0]?1:-1)*100;
function leaveSt(o,tx){if(o.st>=0&&POS[o.st][1]>PY){const sx=sideX(o.st,tx);o.q.push([sx,o.y],[sx,o.py])}else if(o.st>=0)o.q.push([o.x,o.py])}
function next(o){
  const own=owned();o.q=[];
  if(!own.length||o.left--<=0){leaveSt(o,0);o.q.push([32,o.py],[32,404],[-24,404]);o.st=-2;return}
  let W=0;const w=own.map(i=>{const v=i===o.st?.15:envMult(S.area,i)+(einOn(S.area,i)?2:0);W+=v;return v});let r=Math.random()*W,k=0;while(k<own.length-1&&(r-=w[k])>0)k++;
  const i=own[k],P=POS[i],dx=P[0]+rnd(-46,46),dy=P[1]+rnd(16,34);
  if(o.st===i){o.q.push([dx,dy])}else{leaveSt(o,dx);if(o.st===-1&&o.y>380)o.q.push([32,404],[32,o.py]);if(P[1]>PY){const sx=sideX(i,o.x);o.q.push([sx,o.py],[sx,dy],[dx,dy])}else o.q.push([dx,o.py],[dx,dy])}
  o.st=i;
}
const wantG=()=>{const n=owned().length?4+areaLv(S.area)/4:0,w=weather();return Math.min(S.eco?14:30,Math.round(n*(phase()==='Nacht'?.6:1)*(w==='regen'?.75:1)))+Math.min(14,extraG)};
function stepGuest(o,dt){
  if(o.w>0){o.w-=dt;o.ph+=dt*2;if(o.w<=0)next(o);return}
  const t=o.q[0];if(!t){if(o.st===-2){o.gone=1;return}o.w=rnd(2,6);if(Math.random()<.1&&bubbles.length<2){const w=weather();say(o,pick(w==='regen'||w==='sturm'?SAY.r:isNight()?SAY.n:SAY.d))}return}
  const dx=t[0]-o.x,dy=t[1]-o.y,d=Math.hypot(dx,dy),v=o.v*dt*(weather()==='regen'?1.25:1);if(d<=v){o.x=t[0];o.y=t[1];o.q.shift()}else{o.x+=dx/d*v;o.y+=dy/d*v;if(Math.abs(dx)>1)o.d=dx>0?1:-1}o.ph+=dt*9*(o.v/36);
}
const say=(o,t)=>bubbles.push({o,t,l:3.2});
/* ---------- Fahrzeuge ---------- */
let carIn=1;
function newCar(k){cars.push({x:-80,k:k||pick(['camper','womo','auto','bulli']),st:0,w:0})}
function stepCars(dt){
  carIn-=dt;const need=wantG()-guests.length;
  if(carIn<=0){if(owned().length&&cars.length<3&&(need>0||Math.random()<.4))newCar();carIn=need>6?rnd(3,5):rnd(8,14)}
  for(const c of cars){if(c.st===0){const front=cars.some(o=>o!==c&&o.st<2&&o.x>c.x&&o.x-c.x<130);if(!front)c.x+=dt*95;if(c.x>=92){c.st=1;c.w=1.6;c.n=c.k==='bus'?10:2+(Math.random()*2|0)}}
    else if(c.st===1){c.w-=dt;if(c.n>0&&c.w<1.2){c.n--;c.w=Math.max(c.w,.5);if(guests.length<56)guests.push(newGuest(46+rnd(-8,8),404,c.k==='bus'?false:undefined))}if(c.w<=0)c.st=2}
    else c.x+=dt*110}
  cars=cars.filter(c=>c.x<WW+90);
}
/* Fertige Baustelle sichtbar machen: Neues fällt von oben auf den Platz */
function showDone(j){
  const i=j.i,[x,y]=POS[i],lv=S.ar[j.a].lv[i],n=whatsNew(j.a,i,lv),now=performance.now(),nm=AREAS[j.a].st[i].n;
  if(j.a!==S.area||openSh()){if(n.ty==='stage'||lv===1)toast(nm+(lv===1?' ist eröffnet':': großer Ausbau fertig'));if(j.a!==S.area)return}
  if(n.ty==='prop')n.slots.forEach((s,k)=>{drops[j.a+'-'+i+'-'+s]=now+k*260;const p=SLOT[s];setTimeout(()=>burst(x+p[0],y+p[1],7,['#fff','#e9dfc7'],50),340+k*260)});
  squash[j.a+'-'+i]=now;
  if(n.ty==='stage'||lv===1){burst(x,y-40,46,CONF,150);float(x,y-112,lv===1?nm+' eröffnet':CH[j.ch||'g'].n,'#ffe066',1)}else float(x,y-100,n.t.replace('Eröffnung mit ',''),'#fff');
  if(n.ty==='stage')float(x,y-84,'+1 Forschungspunkt','#9bd8ff');if(j.ad)float(x,y-128,'Neue Bewerbung','#ffc24b');
  haptic(n.ty==='stage'?22:8);
}
function enterArea(){guests=[];cars=[];floats=[];parts=[];bubbles=[];prog=Array(8).fill(0);drops={};squash={};cam=0;camT=null;carIn=.2;dogs=[];
  const n=Math.min(wantG(),24),own=owned();for(let k=0;k<n&&own.length;k++){const i=pick(own),o=newGuest(POS[i][0]+rnd(-46,46),POS[i][1]+rnd(16,34));o.st=i;o.q=[];o.w=rnd(.5,5);guests.push(o)}}

/* ---------- Landschaft ---------- */
const tree=(k,x,y,h)=>{const i=im(k);if(!i)return;const w=h*i.naturalWidth/i.naturalHeight;ell(x,y-1,w*.4,w*.1,'#1a203030',0);g.drawImage(i,x-w/2,y-h,w,h)};
function land(a){
  const T=THEME[a];let sd=a*97+13;const R=()=>(sd=(sd*16807)%2147483647)/2147483647;
  const H=im('h'+a);if(H){/* der Wald reicht bis über den Bildrand, sonst hätte er oben eine Kante */const h=a===0?156:WW*H.naturalHeight/H.naturalWidth,w=h*H.naturalWidth/H.naturalHeight;g.drawImage(H,(WW-w)/2,146-h,w,h)}
  /* Boden */
  g.beginPath();g.moveTo(-10,WH+10);g.lineTo(-10,138);for(let x=0;x<=WW+60;x+=60)g.quadraticCurveTo(x-30,a===1?129:131,x,137);g.lineTo(WW+10,WH+10);g.closePath();fs(T.gr,2);
  for(let i=0;i<9;i++)ell(R()*WW,160+R()*230,40+R()*70,9+R()*12,T.gr2+'59',0);
  for(let i=0;i<150;i++){const x=R()*WW,y=148+R()*250;if(a===1)ell(x,y,1.6,1,T.gr2,0);else{lin([x-3,y,x-4,y-5],1.5,T.gr2);lin([x,y,x,y-7],1.5,T.gr2);lin([x+3,y,x+4,y-5],1.5,T.gr2);if(i%9===0)cir(x+7,y-3,1.8,['#fff','#ffd166','#ff8fab'][i%3],.8)}}
  /* Wege */
  g.lineCap='round';const W=[[[14,PY,WW-14,PY],28],[[32,PY,32,406],24]];POS.forEach(([x,y])=>{if(y<PY)W.push([[x,PY,x,y+18],20]);else W.push([[x-100,PY,x-100,y+26,x+100,y+26,x+100,PY],18])});W.forEach(([p,w])=>lin(p,w+4,shade(T.path,.6)));W.forEach(([p,w])=>lin(p,w,T.path));W.forEach(([p,w])=>lin(p,w*.5,shade(T.path,1.04)));
  for(let i=0;i<60;i++)ell(20+R()*(WW-40),PY-9+R()*18,1.8,1.1,shade(T.path,.78),0);
  /* Straße und Einfahrt */
  box(-10,408,WW+20,40,0,'#5d6473');box(-10,409,WW+20,3,0,'#767e8f',0);for(let x=0;x<WW;x+=46)box(x,424,22,3,1,'#f1f3f7',0);
  for(const x of[11,55]){lin([x,404,x,358],6.6);lin([x,404,x,358],4,'#a5673f')}box(1,342,72,20,4,'#e8b878');box(4,345,66,14,3,'#f3cf9a',0);g.fillStyle=OL;g.font='800 11px system-ui,sans-serif';g.textAlign='center';g.fillText('CAMPING',37,356);
  /* Bäume hinten und an den Rändern */
  const[lo,hi]=T.th;for(let i=0;i<20;i++)tree(T.tree,i*46+R()*24,152+R()*9,(lo+R()*(hi-lo))*.8);
  for(const[x,y]of[[223,200],[433,200],[652,200],[874,206],[462,400],[250,400],[678,400],[884,400]])tree(T.tree,x+R()*8,y,lo+R()*(hi-lo));
}
/* ---------- Himmel ---------- */
const SKY=[[0,'#ffd9b0','#a9d8f0'],[.12,'#bfe8f7','#6fc1ee'],[.55,'#c9ecf8','#62b7ec'],[.66,'#ffb27a','#7c7fc4'],[.76,'#5a4b86','#2b2d5c'],[.84,'#2a3468','#131735'],[.95,'#2a3468','#131735'],[1,'#ffd9b0','#a9d8f0']];
const mix=(a,b,t)=>{const p=h=>[1,3,5].map(i=>parseInt(h.substr(i,2),16)),x=p(a),y=p(b);return'rgb('+x.map((v,i)=>Math.round(v+(y[i]-v)*t)).join()+')'};
const nightA=()=>{const t=dayT();return t<.08?.42*(1-t/.08):t<.62?0:t<.8?.52*(t-.62)/.18:t<.96?.52:.52-.1*(t-.96)/.04};
const clouds=Array.from({length:5},(_,i)=>({x:i*210+40,y:20+i*13%44,s:.7+(i*37%10)/16}));
let rainA=0,cloudA=0;
function drawSky(dt){
  const t=dayT();let i=0;while(i<SKY.length-2&&t>=SKY[i+1][0])i++;const u=(t-SKY[i][0])/(SKY[i+1][0]-SKY[i][0]),gr=ctx.createLinearGradient(0,-OY,0,140);
  gr.addColorStop(0,mix(SKY[i][2],SKY[i+1][2],u));gr.addColorStop(1,mix(SKY[i][1],SKY[i+1][1],u));ctx.fillStyle=gr;ctx.fillRect(cam,-OY-1,VW,150+OY);
  g=ctx;const n=nightA();if(n>.2){ctx.fillStyle='#fff';for(let k=0;k<46;k++){const x=cam+(k*73.7)%VW,y=-OY+(k*41.3)%(96+OY);ctx.globalAlpha=(n-.2)*3*(.45+.4*Math.sin(performance.now()/700+k));if(ctx.globalAlpha>0)ctx.fillRect(x,y,1.6,1.6)}ctx.globalAlpha=1}
  const sx=t<.76?(t+.04)/.78:(t-.76)/.26,X=cam+VW*(.05+.9*sx),Y=92-Math.sin(Math.max(0,Math.min(1,sx))*3.14)*(62+Math.max(0,OY)*.6);
  if(t<.76)cir(X,Y,15,t>.6?'#ff9d5c':'#ffe066',2);else{cir(X,Y,12,'#f3f0dc',2);cir(X-3,Y-3,2.4,'#d9d4b8',0);cir(X+4,Y+3,1.8,'#d9d4b8',0)}
  const w=weather(),wet=w==='regen'||w==='sturm';cloudA+=((w==='sonne'?.25:1)-cloudA)*Math.min(1,dt*.8);rainA+=((wet?1:0)-rainA)*Math.min(1,dt*1.2);
  for(const c of clouds){c.x+=dt*(w==='sturm'?60:7)*c.s;if(c.x>WW+90)c.x=-90;ctx.save();ctx.translate(c.x,c.y+8-OY*.5);ctx.scale(c.s*(.6+cloudA*.7),c.s*(.6+cloudA*.7));const f=wet?'#aeb8c9':'#fff';g.beginPath();g.moveTo(-22,12);g.arc(-22,0,12,1.57,4.5);g.arc(-3,-9,16,3.7,5.9);g.arc(20,1,11,4.5,1.57);g.closePath();fs(f,1.8);ctx.restore()}
}
const glowS=()=>sprite('glow',128,64,64,()=>{const r=g.createRadialGradient(0,0,0,0,0,62);r.addColorStop(0,'#ffcf7acc');r.addColorStop(.4,'#ffb34d55');r.addColorStop(1,'#ffa53a00');g.fillStyle=r;g.fillRect(-64,-64,128,128)});
/* ---------- Ein Bild zeichnen ---------- */
function draw(dt){
  const now=performance.now(),q=K*DPR,a=S.area,A=S.ar[a],off=blackout>Date.now();
  if(camT!==null){const t=Math.max(0,Math.min(WW-VW,camT));if(calm.matches)cam=t;else cam+=(t-cam)*Math.min(1,dt*7);if(Math.abs(t-cam)<.5)camT=null}clampCam();
  let ox=0;if(shake>0&&!calm.matches){shake-=dt;ox=Math.sin(now/28)*2.4*Math.min(1,shake)}
  ctx.setTransform(q,0,0,q,(-cam+ox)*q,OY*q);ctx.lineJoin=ctx.lineCap='round';g=ctx;drawSky(dt);
  const L=sprite('land'+a+(im('h'+a)?1:0)+(im(THEME[a].tree)?1:0),WW,10,WH+4,()=>{g.translate(-WW/2,0);land(a)});ctx.drawImage(L.c,0,-10,WW,WH+14);
  /* Bauplätze und Angebote, alles nach Tiefe sortiert */
  const D=[],lights=[],act=S.q.slice(0,crews()),tm=Date.now(),nx=A.lv.findIndex((l,i)=>!plan(a,i).l);
  const job=i=>act.find(j=>j.a===a&&j.i===i);
  A.lv.forEach((l,i)=>{const[x,y]=POS[i],J=job(i);if(!vis(x))return;
    if(J)D.push([y+30,()=>{const s=pic('bau',58);if(s)put(s,x-34,y+22);const w=pic('g8',40);const f=im('w8'),hop=Math.abs(Math.sin(now/130))*3;ctx.save();ctx.translate(x+22,y+31-hop);ctx.rotate(Math.sin(now/130)*.09);ctx.scale(-1,1);if(f)frame8(f,now/110|0,40);else if(w)put(w,0,0);ctx.restore();if(Math.random()<.05)burst(x+rnd(-20,20),y+10,2,['#e9dfc7','#fff'],40)}]);
    if(!l){if(!J){const s=pic('plot',0,78);if(s){ctx.globalAlpha=i===nx?1:.45;put(s,x,y+14);ctx.globalAlpha=1}if(i===nx){const t=AREAS[a].st[i].n;ctx.font='700 11px system-ui,sans-serif';ctx.textAlign='center';const w=ctx.measureText(t).width+14;box(x-w/2,y-64,w,18,6,'#fff8e7',1.4);ctx.fillStyle=OL;ctx.fillText(t,x,y-51)}}return}
    const st=AREAS[a].st[i],lk=lookOf(l),n=bName(a,i,l);
    D.push([y,()=>{const sq=squash[a+'-'+i];let sy=1,sx=1;if(sq&&now-sq<700){const t=(now-sq)/700,e=Math.exp(-4*t)*Math.cos(t*18);sy=1-.2*e;sx=1+.13*e}const s=pic(n,0,(BWX[n]||BW[lk])+(stageOf(l)%2?0:7),122+lk*8);if(!s)return;ell(x,y+6,s.w*.42,9,'#1a203030',0);ctx.save();ctx.translate(x,y+10);ctx.scale(sx,sy);put(s,0,0);ctx.restore();alive(st.k,x,y,s.up,now)}]);
    lights.push([x,y-26,1.6]);
    for(let k=0;k<8;k++){const gr=propGrade(l,k);if(gr<0)continue;const p=st.p[k],P=SLOT[k],dt0=now-(drops[a+'-'+i+'-'+k]||-1e9);if(dt0<0)continue;let dy=0;if(dt0<620&&!calm.matches){const t=dt0/360;dy=t<1?-150*(1-t*t):-14*Math.sin((dt0-360)/260*3.14)}
      D.push([y+P[1],()=>{const s=pic(p,PHT[p]);if(!s)return;const X=x+P[0],Y=y+P[1];base(X,Y,gr,s.w*.5);put(s,X,Y+2+dy-(gr>2?5:0));if(gr===4)spark(X,Y-PHT[p],now+k*400)}]);if(p==='lampe'||p==='feuer'||gr===2)lights.push([x+P[0],y+P[1]-(p==='lampe'?20:14),p==='lampe'||p==='feuer'?.8:.55,p==='feuer'])}});
  const wet=rainA>.4;
  for(const o of guests)if(vis(o.x))D.push([o.y,()=>{ctx.save();ctx.translate(o.x,o.y);ctx.scale(o.s*o.d,o.s);const w=o.w<=0;guest(o.p,o.ph,w,wet&&o.s>.85);ctx.restore()}]);
  for(const o of dogs)D.push([o.y,()=>{ctx.save();ctx.translate(o.x,o.y);ctx.scale(o.d,1);dogP(o.ph);ctx.restore()}]);
  for(const c of cars)D.push([ROAD+8,()=>{ctx.save();ctx.translate(c.x,ROAD+8+(c.st!==1?Math.sin(now/60)*.5:0));{const s=pic('v_'+c.k,0,c.k==='bus'?128:c.k==='auto'?112:92);ell(0,1,c.k==='bus'?56:42,5,'#1a203038',0);if(s)put(s,0,3)}ctx.restore()}]);
  D.sort((x,y)=>x[0]-y[0]);for(const d of D)d[1]();
  /* Regen */
  if(rainA>.02){const st=weather()==='sturm';ctx.strokeStyle='rgba(214,236,255,'+.6*rainA+')';ctx.lineWidth=1.3;ctx.beginPath();const n=calm.matches?0:st?130:70;for(let k=0;k<n;k++){const x=cam+((k*97.3+now*(st?.5:.12))%(VW+60))-30,y=-OY+((k*53.9+now*.62*(1+k%3*.2))%(VH));ctx.moveTo(x,y);ctx.lineTo(x-(st?-9:-2.5),y+11)}ctx.stroke();ctx.fillStyle='rgba(40,55,90,'+(st?.26:.15)*rainA+')';ctx.fillRect(cam-5,-OY-2,VW+10,VH+4)}
  /* Nacht und Lichter */
  const n=nightA();if(n>.01){ctx.fillStyle='rgba(16,20,62,'+n+')';ctx.fillRect(cam-5,-OY-2,VW+10,VH+4);
    if(!off&&n>.12){const G=glowS();ctx.globalCompositeOperation='screen';ctx.globalAlpha=Math.min(.62,(n-.1)*1.6);for(const l of lights){const r=62*l[2]*(l[3]?1+.08*Math.sin(now/90+l[0]):1);ctx.drawImage(G.c,l[0]-r,l[1]-r,r*2,r*2)}for(const c of cars)ctx.drawImage(G.c,c.x+18,ROAD-24,70,50);ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over'}}
  if(off&&n<=.12){ctx.fillStyle='#10143e55';ctx.fillRect(cam-5,-OY-2,VW+10,VH+4)}
  /* Baustelle oder laufende Einnahmen je Angebot, dazu wer hier arbeitet */
  A.lv.forEach((l,i)=>{const J=job(i),[x,y]=POS[i],Y=y+43;if(!l&&!J||!vis(x))return;const m=l&&mgOf(a,i),bx=(p,c,h)=>{ctx.beginPath();ctx.roundRect(x-28,Y,56,h,h/2);ctx.fillStyle='#12141ddd';ctx.fill();if(p>.05){ctx.beginPath();ctx.roundRect(x-27,Y+1,54*Math.min(1,p),h-2,h/2-1);ctx.fillStyle=c;ctx.fill()}};
    if(J){const left=Math.max(0,(J.end||tm+J.d)-tm);bx(1-left/J.d,'#ffb347',9);ctx.font='800 11px system-ui,sans-serif';ctx.textAlign='center';ctx.strokeStyle='#1d1828';ctx.lineWidth=3.5;const t=dur(left/1000);ctx.strokeText(t,x,Y-3);ctx.fillStyle='#ffd9a0';ctx.fillText(t,x,Y-3)}else bx(prog[i],einOn(a,i)?'#ffb703':'#a5e65a',6);
    if(m){const p=im('m_'+m.id),e=einOn(a,i),R=e?15+Math.sin(now/90)*1.5:13,X=x+45,Z=Y+2;ctx.save();ctx.beginPath();ctx.arc(X,Z,R,0,7);ctx.fillStyle='#2e3a4d';ctx.fill();ctx.save();ctx.clip();if(p)ctx.drawImage(p,X-R,Z-R,R*2,R*2);ctx.restore();ctx.lineWidth=2.6;ctx.strokeStyle=e?'#ffb703':RAR[m.r].c;ctx.stroke();ctx.restore()}});
  /* Teilchen */
  for(const p of parts){p.l-=dt;p.vy+=p.g*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;ctx.globalAlpha=Math.max(0,Math.min(1,p.l*2));ctx.fillStyle=p.c;ctx.save();ctx.translate(p.x,p.y);ctx.rotate(p.w+p.l*5);ctx.fillRect(-p.r,-p.r*.6,p.r*2,p.r*1.2);ctx.restore()}ctx.globalAlpha=1;parts=parts.filter(p=>p.l>0);
  /* Sprechblasen und Beträge, immer im Bild */
  const txt=(t,x,y,c,f)=>{ctx.font=f;ctx.textAlign='center';const w=ctx.measureText(t).width/2+6;x=Math.max(cam+w,Math.min(cam+VW-w,x));ctx.strokeStyle='#1d1828';ctx.lineWidth=4;ctx.strokeText(t,x,y);ctx.fillStyle=c;ctx.fillText(t,x,y)};
  for(const b of bubbles){b.l-=dt;if(b.o.gone||!vis(b.o.x))continue;ctx.font='600 11px system-ui,sans-serif';const w=ctx.measureText(b.t).width+16,x=Math.max(cam+w/2+4,Math.min(cam+VW-w/2-4,b.o.x)),y=b.o.y-56;ctx.globalAlpha=Math.min(1,b.l*2);box(x-w/2,y-12,w,22,8,'#fff',1.6);poly([b.o.x-4,y+9.4,b.o.x+4,y+9.4,b.o.x,y+16],'#fff',0);ctx.fillStyle=OL;ctx.textAlign='center';ctx.fillText(b.t,x,y+3);ctx.globalAlpha=1}bubbles=bubbles.filter(b=>b.l>0&&!b.o.gone);
  for(const f of floats){f.a+=dt;const L=f.big?2.4:1.5,t=f.a/L;ctx.globalAlpha=t>.7?Math.max(0,(1-t)/.3):1;const s=f.a<.14?.6+f.a/.14*.4:1;ctx.save();ctx.translate(f.x,f.y-t*(f.big?22:30));ctx.scale(s,s);ctx.translate(-f.x,-f.y);txt(f.t,f.x,f.y,f.c,(f.big?'800 17px':'700 13px')+' -apple-system,system-ui,sans-serif');ctx.restore()}ctx.globalAlpha=1;floats=floats.filter(f=>f.a<(f.big?2.4:1.5));
}
/* Aufgewertete Bauteile: Blumen, Lichter, Silber, Gold */
function base(x,y,gr,w){ell(x,y,w*.8,4,'#1a203030',0);if(gr>2){ell(x,y+1,w+3,6,gr>3?'#c98a14':'#8592a8',1.5);ell(x,y-3,w+3,6,gr>3?'#ffcf4a':'#dbe3ee',1.5)}else if(gr)for(const[d,c]of[[-1,'#ff7aa2'],[-.55,'#fff'],[.6,'#ffd166'],[1.02,'#ff7aa2']]){lin([x+d*w,y+5,x+d*w,y+1],1.4,'#3e8e41');cir(x+d*w,y,gr>1?2.9:2.5,gr>1?'#ffe066':c,1)}}
function spark(x,y,t){const p=(t/1800)%1;if(p>.45)return;const s=5*Math.sin(p/.45*3.14);g=ctx;poly([x,y-s,x+s*.3,y-s*.3,x+s,y,x+s*.3,y+s*.3,x,y+s,x-s*.3,y+s*.3,x-s,y,x-s*.3,y-s*.3],'#fff6c9',1)}
/* Laufstreifen mit 8 Bildern nebeneinander, Höhe h */
const frame8=(i,f,h)=>{const w=i.naturalWidth/8,H=i.naturalHeight,k=h/H;ctx.drawImage(i,(f%8)*w,0,w,H,-w*k/2,-h,w*k,h)};
function guest(p,ph,walk,umb){
  ell(0,0,8,2.4,'#1a203038',0);const f=im('w'+p);if(walk&&f)frame8(f,Math.floor(ph*.9)%8,40);else{const s=pic('g'+p,40);if(s)put(s,0,1+Math.sin(ph)*.5)}
  if(umb){lin([5,-16,5,-42],1.5);g.beginPath();g.moveTo(-12,-38);g.quadraticCurveTo(5,-58,22,-38);g.closePath();fs(CONF[p%5],1.7)}
}
function dogP(ph){ell(0,0,9,2.4,'#1a203038',0);const f=im('w9');if(f)frame8(f,Math.floor(ph)%8,26);else{const s=pic('dog',26);if(s)put(s,0,0)}}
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
  const gu=guests.find(q=>Math.abs(q.x-x)<12&&y<q.y+5&&y>q.y-40);if(gu){bubbles=bubbles.filter(b=>b.o!==gu);const w=weather();say(gu,pick(w==='regen'||w==='sturm'?SAY.r:isNight()?SAY.n:SAY.d));return}
  const i=POS.findIndex(p=>Math.abs(p[0]-x)<78&&y<p[1]+44&&y>p[1]-80);if(i>=0)openStation(i)});
cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up)}
