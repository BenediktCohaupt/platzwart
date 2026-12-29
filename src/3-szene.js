/* ==================== 3. Szene: Welt, Gäste, Wetter, Effekte ==================== */
const WW=900,WH=440,PY=268,ROAD=424;
const POS=[[142,350],[120,210],[326,210],[356,350],[572,350],[540,210],[786,350],[764,210]];
const SLOT=[[-70,8],[70,8],[-48,25],[48,25],[-22,33],[24,33],[-79,-15],[79,-15]];
const THEME=[
 {gr:'#8fce6a',gr2:'#7cbf5a',path:'#ecd9ab',hill:['#5fa777','#7fbf82'],tree:'fir'},
 {gr:'#f3dda3',gr2:'#e6cb88',path:'#fbf0cf',hill:['#e2cd8f','#cbbf7b'],tree:'gras'},
 {gr:'#9ed27c',gr2:'#86c069',path:'#e5d8c0',hill:['#8a94a8','#6f9f78'],tree:'fir'},
 {gr:'#d3cf7c',gr2:'#c2bb64',path:'#f1dfbd',hill:['#c9a55c','#a9b064'],tree:'zyp'}];
const cv=document.getElementById('cv'),ctx=cv.getContext('2d');
const calm=matchMedia('(prefers-reduced-motion:reduce)');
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
  const o=g;g=c.getContext('2d');g.lineJoin=g.lineCap='round';g.setTransform(q,0,0,q,w/2*q,up*q);fn();g=o;s={c,w,up,h:up+down};
  if(sprites.size>420)sprites.clear();sprites.set(key,s);return s;
}
const put=(s,x,y)=>ctx.drawImage(s.c,x-s.w/2,y-s.up,s.w,s.h);

/* ---------- Tageszeit und Wetter: aus der Uhr berechnet, daher auf jedem Gerät gleich ---------- */
const DAYLEN=300,WLEN=150;
const PH=[['Morgen',0],['Tag',.2],['Abend',.62],['Nacht',.78]];
let forceW=null; // Ereignis kann das Wetter kurz bestimmen
const dayT=()=>(Date.now()/1000%DAYLEN)/DAYLEN;
const phase=()=>{const t=dayT();let p='Morgen';for(const x of PH)if(t>=x[1])p=x[0];return p};
const wAt=k=>{let h=Math.imul(k^0x5bd1e995,0x27d4eb2d);h^=h>>>15;h=Math.imul(h,0x85ebca6b);h=((h^h>>>13)>>>0)/4294967296;return h<.52?'sonne':h<.76?'wolken':'regen'};
const wIdx=()=>Math.floor(Date.now()/1000/WLEN);
const weather=()=>forceW&&forceW.until>Date.now()?forceW.w:S.buys<12?'sonne':wAt(wIdx());
const WN={sonne:'Sonnig',wolken:'Bewölkt',regen:'Regen',sturm:'Sturm'};
const isNight=()=>{const p=phase();return p==='Abend'||p==='Nacht'};
function envMult(a,i){
  const t=AREAS[a].st[i].t,w=weather(),wet=w==='regen'||w==='sturm';
  if(t==='w'){if(wet)return S.res.r>2?1:.7;return w==='sonne'&&!isNight()?1.3:1}
  if(t==='i')return wet?1.4:1;if(t==='n')return isNight()?1.5:1;return 1;
}
/* ---------- Laufender Zustand (wird nicht gespeichert) ---------- */
let prog=Array(8).fill(0),guests=[],cars=[],floats=[],parts=[],drops={},squash={},bubbles=[],blackout=0,shake=0,extraG=0,dogs=[],bus=0;
const boostF=()=>{let m=1;const n=Date.now();for(const b of S.bo)if(b.until>n)m*=b.m;return m};
const liveRate=(a,i)=>baseRate(a,i)*envMult(a,i)*boostF()*(einOn(a,i)?3:1);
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
  const p={sk:pick(SK),ha:pick(HA),sh:pick(SH),pa:pick(PA),um:pick(CONF),bag:Math.random()<.35?pick(SH):0,hat:Math.random()<.25?pick(['#f1d18a','#ef476f','#3a86ff','#fff']):0};
  const q={x,y,s:kid?.72:rnd(.94,1.06),p,ph:rnd(0,6),v:rnd(30,44)*(kid?1.2:1),q:[],w:0,st:-1,left:2+(Math.random()*4|0),d:1,py:PY+rnd(-9,9),say:null};next(q);return q;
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
const wantG=()=>{const n=owned().length?4+areaLv(S.area)/6:0,w=weather();return Math.min(S.eco?18:38,Math.round(n*(phase()==='Nacht'?.6:1)*(w==='regen'?.75:1)))+Math.min(14,extraG)};
function stepGuest(o,dt){
  if(o.w>0){o.w-=dt;o.ph+=dt*2;if(o.w<=0)next(o);return}
  const t=o.q[0];if(!t){if(o.st===-2){o.gone=1;return}o.w=rnd(2,6);if(Math.random()<.1&&bubbles.length<2){const w=weather();say(o,pick(w==='regen'||w==='sturm'?SAY.r:isNight()?SAY.n:SAY.d))}return}
  const dx=t[0]-o.x,dy=t[1]-o.y,d=Math.hypot(dx,dy),v=o.v*dt*(weather()==='regen'?1.25:1);if(d<=v){o.x=t[0];o.y=t[1];o.q.shift()}else{o.x+=dx/d*v;o.y+=dy/d*v;if(Math.abs(dx)>1)o.d=dx>0?1:-1}o.ph+=dt*9*(o.v/36);
}
const say=(o,t)=>bubbles.push({o,t,l:3.2});
/* ---------- Fahrzeuge ---------- */
let carIn=1;
function newCar(k){cars.push({x:-80,k:k||pick(['camper','camper','auto']),c:pick(['#ef476f','#3a86ff','#06a77d','#ff9f1c','#8b5cf6']),st:0,w:0})}
function stepCars(dt){
  carIn-=dt;const need=wantG()-guests.length;
  if(carIn<=0){if(owned().length&&cars.length<3&&(need>0||Math.random()<.4))newCar();carIn=need>6?rnd(3,5):rnd(8,14)}
  for(const c of cars){if(c.st===0){const front=cars.some(o=>o!==c&&o.st<2&&o.x>c.x&&o.x-c.x<130);if(!front)c.x+=dt*95;if(c.x>=92){c.st=1;c.w=1.6;c.n=c.k==='bus'?10:2+(Math.random()*2|0)}}
    else if(c.st===1){c.w-=dt;if(c.n>0&&c.w<1.2){c.n--;c.w=Math.max(c.w,.5);if(guests.length<56)guests.push(newGuest(46+rnd(-8,8),404,c.k==='bus'?false:undefined))}if(c.w<=0)c.st=2}
    else c.x+=dt*110}
  cars=cars.filter(c=>c.x<WW+90);
}
/* Kauf sichtbar machen: hinfahren, Neues fällt von oben auf den Platz */
function showBuy(i,from,to){
  const[x,y]=POS[i];if(!S.eco||!vis(x))camT=x-VW/2;const now=performance.now();
  for(let l=from+1;l<=to;l++){const n=whatsNew(S.area,i,l);
    if(n.ty==='prop'){drops[S.area+'-'+i+'-'+n.slot]=now+(l-from-1)*70;const p=SLOT[n.slot];setTimeout(()=>burst(x+p[0],y+p[1],7,['#fff','#e9dfc7'],50),340+(l-from-1)*70);if(to-from===1)float(x+p[0],y+p[1]-44,n.t,'#fff')}
    else if(n.ty==='stage'||l===1){squash[S.area+'-'+i]=now;burst(x,y-40,46,CONF,150);float(x,y-104,l===1?AREAS[S.area].st[i].n+' eröffnet':'Ausbau! Einnahmen ×2','#ffe066',1)}
    else if(n.ty==='gast'){for(let k=0;k<2;k++)if(guests.length<56)guests.push(newGuest(40,404));float(x,y-70,'Mehr Gäste','#fff')}}
}
function enterArea(){guests=[];cars=[];floats=[];parts=[];bubbles=[];prog=Array(8).fill(0);drops={};squash={};cam=0;camT=null;carIn=.2;dogs=[];
  const n=Math.min(wantG(),24),own=owned();for(let k=0;k<n&&own.length;k++){const i=pick(own),o=newGuest(POS[i][0]+rnd(-46,46),POS[i][1]+rnd(16,34));o.st=i;o.q=[];o.w=rnd(.5,5);guests.push(o)}}

/* ---------- Landschaft ---------- */
function tree(k,x,y,s){at(x,y,s,()=>{if(k==='fir'){ell(0,0,16,4,'#1a203026',0);PD.baum()}else if(k==='zyp'){ell(0,0,10,3,'#1a203026',0);rod([0,0,0,-8],3,'#8a5a3b');g.beginPath();g.moveTo(0,-54);g.quadraticCurveTo(13,-20,5,-6);g.lineTo(-5,-6);g.quadraticCurveTo(-13,-20,0,-54);fs('#3d7a4d')}else for(let i=-4;i<=4;i++){g.beginPath();g.moveTo(i*1.8,0);g.quadraticCurveTo(i*2,-9,i*4,-15-(i%2?4:0));g.strokeStyle='#7f9a4a';g.lineWidth=1.8;g.stroke()}})}
function land(a){
  const T=THEME[a];let sd=a*97+13;const R=()=>(sd=(sd*16807)%2147483647)/2147483647;
  const wave=(y,amp,n,f)=>{g.beginPath();g.moveTo(-10,WH);g.lineTo(-10,y);for(let i=0;i<=n;i++){const x=i*WW/n;g.quadraticCurveTo(x-WW/n/2,y-amp*(i%2?1.3:.5),x,y-(i%2?amp*.2:0))}g.lineTo(WW+10,WH);g.closePath();fs(f)};
  if(a===0){wave(92,34,7,T.hill[0]);wave(104,20,9,T.hill[1]);box(-10,100,WW+20,40,0,'#6cc6e4');for(let i=0;i<26;i++){const x=R()*WW,y=106+R()*22;lin([x,y,x+10+R()*14,y],1.4,'#ffffff90')}
    for(const x of[210,640])at(x,118,.7,()=>{poly([0,-34,0,-6,18,-6],'#fff');lin([0,-38,0,0],1.8);g.beginPath();g.moveTo(-14,-4);g.lineTo(22,-4);g.quadraticCurveTo(14,6,0,6);g.quadraticCurveTo(-10,6,-14,-4);fs('#d1495b')})}
  if(a===1){box(-10,74,WW+20,66,0,'#4bb3d6');box(-10,100,WW+20,40,0,'#74cbe6',0);for(let i=0;i<34;i++){const x=R()*WW,y=82+R()*46;lin([x,y,x+5,y-2,x+10,y,x+15,y-2,x+20,y],1.4,'#ffffffa0')}at(700,96,.8,()=>{poly([-26,-2,26,-2,20,8,-20,8],'#d1495b');box(-10,-14,18,12,1,'#fff');box(-4,-24,6,10,1,'#ffd166')})}
  if(a===2){const pk=(x,h,w,f)=>{poly([x-w,140,x,140-h,x+w,140],f);poly([x,140-h,x-w*.27,140-h*.72,x-w*.1,140-h*.78,x+w*.06,140-h*.68,x+w*.24,140-h*.75],'#fff')};pk(110,104,130,'#8a94a8');pk(330,128,150,'#79839a');pk(560,110,140,'#8a94a8');pk(780,132,150,'#79839a');wave(118,16,10,T.hill[1])}
  if(a===3){wave(90,30,6,'#b9b76a');wave(102,26,8,T.hill[0]);wave(114,16,10,T.hill[1]);for(let i=0;i<9;i++)tree('zyp',60+i*98+R()*20,110,.55+R()*.2);at(455,98,.6,()=>{box(-22,-26,44,26,1,'#f3e0bd');poly([-27,-24,0,-42,27,-24],'#c8553d');box(18,-50,14,50,1,'#ecd3a6');poly([15,-49,25,-60,35,-49],'#c8553d');box(-5,-14,10,14,4,'#7a4b2b')})}
  /* Boden */
  g.beginPath();g.moveTo(-10,WH+10);g.lineTo(-10,134);for(let x=0;x<=WW+60;x+=60)g.quadraticCurveTo(x-30,a===1?126:128,x,134);g.lineTo(WW+10,WH+10);g.closePath();fs(T.gr);
  for(let i=0;i<150;i++){const x=R()*WW,y=146+R()*250;if(a===1)ell(x,y,1.6,1,T.gr2,0);else{lin([x-3,y,x-4,y-5],1.5,T.gr2);lin([x,y,x,y-7],1.5,T.gr2);lin([x+3,y,x+4,y-5],1.5,T.gr2)}}
  for(let i=0;i<6;i++)ell(R()*WW,160+R()*220,50+R()*50,12+R()*10,T.gr2+'66',0);
  /* Wege */
  g.lineCap='round';const way=(p,w)=>{lin(p,w+3.4,shade(T.path,.72));},way2=(p,w)=>lin(p,w,T.path);
  const W=[[[14,PY,WW-14,PY],28],[[32,PY,32,406],24]];POS.forEach(([x,y])=>{if(y<PY)W.push([[x,PY,x,y+18],20]);else W.push([[x-100,PY,x-100,y+26,x+100,y+26,x+100,PY],18])});W.forEach(w=>way(...w));W.forEach(w=>way2(...w));
  for(let i=0;i<60;i++)ell(20+R()*(WW-40),PY-9+R()*18,1.6,1,shade(T.path,.82),0);
  /* Straße und Einfahrt */
  box(-10,408,WW+20,40,0,'#5d6473');for(let x=0;x<WW;x+=46)box(x,424,22,3,1,'#f1f3f7',0);
  at(37,404,1,()=>{for(const x of[-26,18])rod([x,0,x,-46],4,'#a5673f');box(-34,-60,68,18,4,'#e8b878');g.fillStyle=OL;g.font='800 10px system-ui,sans-serif';g.textAlign='center';g.fillText('CAMPING',0,-47.5)});
  /* Bäume hinten und an den Rändern */
  for(let i=0;i<22;i++){const x=i*42+R()*22;tree(T.tree,x,148+R()*10,.75+R()*.35)}
  for(const[x,y]of[[232,196],[434,196],[652,196],[872,206],[462,398],[250,398],[676,398],[880,398]])tree(T.tree,x+R()*8,y,1+R()*.2);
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
const thumbKey=(a,i,s)=>'b'+a+'-'+i+'-'+s;
const bSprite=(a,i,s)=>{const st=AREAS[a].st[i];return sprite(thumbKey(a,i,s),210,168,26,()=>BD[st.k](s,st.o))};
/* ---------- Ein Bild zeichnen ---------- */
function draw(dt){
  const now=performance.now(),q=K*DPR,a=S.area,A=S.ar[a],off=blackout>Date.now();
  if(camT!==null){const t=Math.max(0,Math.min(WW-VW,camT));if(calm.matches)cam=t;else cam+=(t-cam)*Math.min(1,dt*7);if(Math.abs(t-cam)<.5)camT=null}clampCam();
  let ox=0;if(shake>0&&!calm.matches){shake-=dt;ox=Math.sin(now/28)*2.4*Math.min(1,shake)}
  ctx.setTransform(q,0,0,q,(-cam+ox)*q,OY*q);ctx.lineJoin=ctx.lineCap='round';g=ctx;drawSky(dt);
  const L=sprite('land'+a,WW,0,WH+4,()=>{g.translate(-WW/2,0);land(a)});ctx.drawImage(L.c,0,0,WW,WH+4);
  if(a===2||a===0){}
  /* Bauplätze */
  let nx=A.lv.findIndex(l=>!l);A.lv.forEach((l,i)=>{if(!l&&vis(POS[i][0])){put(sprite('plot'+(i===nx),130,60,20,()=>drawPlot(i===nx)),POS[i][0],POS[i][1]);if(i===nx){ctx.fillStyle=OL;ctx.font='700 10px system-ui,sans-serif';ctx.textAlign='center';ctx.fillText(AREAS[a].st[i].n.length>11?'Neu':AREAS[a].st[i].n,POS[i][0],POS[i][1]-27)}}});
  /* Alles nach Tiefe sortiert */
  const D=[],lights=[];
  A.lv.forEach((l,i)=>{if(!l)return;const[x,y]=POS[i];if(!vis(x))return;const s=Math.min(6,stageOf(l)),st=AREAS[a].st[i];
    D.push([y,()=>{const sq=squash[a+'-'+i];let sy=1,sx=1;if(sq&&now-sq<700){const t=(now-sq)/700,e=Math.exp(-4*t)*Math.cos(t*18);sy=1-.28*e;sx=1+.18*e}ctx.save();ctx.translate(x,y);ctx.scale(sx,sy);put(bSprite(a,i,s),0,0);ctx.restore();alive(st.k,x,y,s,now)}]);
    lights.push([x,y-22,1.5]);
    for(let k=0;k<8;k++){const gr=propGrade(l,k);if(gr<0)continue;const p=st.p[k],P=SLOT[k],dt0=now-(drops[a+'-'+i+'-'+k]||-1e9);if(dt0<0)continue;let dy=0,e=1;if(dt0<620&&!calm.matches){const t=dt0/360;if(t<1)dy=-150*(1-t*t);else{const b=(dt0-360)/260;dy=-14*Math.sin(b*3.14)}e=t<1?.9:1}
      D.push([y+P[1],()=>{const sp=sprite('p'+p+gr,64,60,12,()=>drawProp(p,gr));ctx.drawImage(sp.c,x+P[0]-32*e,y+P[1]+dy-60*e,64*e,72*e)}]);if(p==='lampe'||p==='feuer'||gr>1)lights.push([x+P[0],y+P[1]-(p==='lampe'?32:14),p==='lampe'||p==='feuer'?.8:.55,p==='feuer'])}
    const m=mgOf(a,i);if(m)D.push([y+15,()=>{const ein=einOn(a,i);ctx.save();ctx.translate(x+(ein?Math.sin(now/110)*26:57),y+15-(ein?Math.abs(Math.sin(now/90))*4:0));ctx.scale(1.12,1.12);person({sk:m.l.sk,ha:m.l.hair,sh:m.l.sh,pa:'#2d2d3a',hat:m.l.hc||'#ffcf4a',bag:0},now/90,ein,false);ctx.restore()}])});
  const wet=rainA>.4;
  for(const o of guests)if(vis(o.x))D.push([o.y,()=>{ctx.save();ctx.translate(o.x,o.y);ctx.scale(o.s*o.d,o.s);const w=o.w<=0;person(o.p,o.ph,w,wet&&o.s>.8);ctx.restore()}]);
  for(const o of dogs)D.push([o.y,()=>{ctx.save();ctx.translate(o.x,o.y);ctx.scale(o.d,1);dog(o.ph,1,o.c);ctx.restore()}]);
  for(const c of cars)D.push([ROAD+8,()=>{ctx.save();ctx.translate(c.x,ROAD+8+(c.st!==1?Math.sin(now/60)*.5:0));vehicle(c);ctx.restore()}]);
  D.sort((x,y)=>x[0]-y[0]);for(const d of D)d[1]();
  /* Regen */
  if(rainA>.02){const st=weather()==='sturm';ctx.strokeStyle='rgba(214,236,255,'+.6*rainA+')';ctx.lineWidth=1.3;ctx.beginPath();const n=calm.matches?0:st?130:70;for(let k=0;k<n;k++){const x=cam+((k*97.3+now*(st?.5:.12))%(VW+60))-30,y=-OY+((k*53.9+now*.62*(1+k%3*.2))%(VH));ctx.moveTo(x,y);ctx.lineTo(x-(st?-9:-2.5),y+11)}ctx.stroke();ctx.fillStyle='rgba(40,55,90,'+(st?.26:.15)*rainA+')';ctx.fillRect(cam-5,-OY-2,VW+10,VH+4)}
  /* Nacht und Lichter */
  const n=nightA();if(n>.01){ctx.fillStyle='rgba(16,20,62,'+n+')';ctx.fillRect(cam-5,-OY-2,VW+10,VH+4);
    if(!off&&n>.12){const G=glowS();ctx.globalCompositeOperation='screen';ctx.globalAlpha=Math.min(.62,(n-.1)*1.6);for(const l of lights){const r=62*l[2]*(l[3]?1+.08*Math.sin(now/90+l[0]):1);ctx.drawImage(G.c,l[0]-r,l[1]-r,r*2,r*2)}for(const c of cars)ctx.drawImage(G.c,c.x+18,ROAD-24,70,50);ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over'}}
  if(off&&n<=.12){ctx.fillStyle='#10143e55';ctx.fillRect(cam-5,-OY-2,VW+10,VH+4)}
  /* Fortschritt je Angebot */
  A.lv.forEach((l,i)=>{if(!l||!vis(POS[i][0]))return;const[x,y]=POS[i],Y=y+43;ctx.beginPath();ctx.roundRect(x-26,Y,52,6,3);ctx.fillStyle='#12141dcc';ctx.fill();const p=Math.min(1,prog[i]);if(p>.04){ctx.beginPath();ctx.roundRect(x-25,Y+1,50*p,4,2);ctx.fillStyle=einOn(a,i)?'#ffb703':'#a5e65a';ctx.fill()}});
  /* Teilchen */
  for(const p of parts){p.l-=dt;p.vy+=p.g*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;ctx.globalAlpha=Math.max(0,Math.min(1,p.l*2));ctx.fillStyle=p.c;ctx.save();ctx.translate(p.x,p.y);ctx.rotate(p.w+p.l*5);ctx.fillRect(-p.r,-p.r*.6,p.r*2,p.r*1.2);ctx.restore()}ctx.globalAlpha=1;parts=parts.filter(p=>p.l>0);
  /* Sprechblasen und Beträge, immer im Bild */
  const txt=(t,x,y,c,f)=>{ctx.font=f;ctx.textAlign='center';const w=ctx.measureText(t).width/2+6;x=Math.max(cam+w,Math.min(cam+VW-w,x));ctx.strokeStyle='#1d1828';ctx.lineWidth=4;ctx.strokeText(t,x,y);ctx.fillStyle=c;ctx.fillText(t,x,y)};
  for(const b of bubbles){b.l-=dt;if(b.o.gone||!vis(b.o.x))continue;ctx.font='600 11px system-ui,sans-serif';const w=ctx.measureText(b.t).width+16,x=Math.max(cam+w/2+4,Math.min(cam+VW-w/2-4,b.o.x)),y=b.o.y-48;ctx.globalAlpha=Math.min(1,b.l*2);box(x-w/2,y-12,w,22,8,'#fff',1.6);poly([b.o.x-4,y+9.4,b.o.x+4,y+9.4,b.o.x,y+16],'#fff',0);ctx.fillStyle=OL;ctx.textAlign='center';ctx.fillText(b.t,x,y+3);ctx.globalAlpha=1}bubbles=bubbles.filter(b=>b.l>0&&!b.o.gone);
  for(const f of floats){f.a+=dt;const L=f.big?2.4:1.5,t=f.a/L;ctx.globalAlpha=t>.7?Math.max(0,(1-t)/.3):1;const s=f.a<.14?.6+f.a/.14*.4:1;ctx.save();ctx.translate(f.x,f.y-t*(f.big?22:30));ctx.scale(s,s);ctx.translate(-f.x,-f.y);txt(f.t,f.x,f.y,f.c,(f.big?'800 17px':'700 13px')+' -apple-system,system-ui,sans-serif');ctx.restore()}ctx.globalAlpha=1;floats=floats.filter(f=>f.a<(f.big?2.4:1.5));
}
/* Bewegte Kleinigkeiten an den Anlagen */
const smoke=(x,y,now,c)=>{for(let k=0;k<3;k++){const t=((now/1700+k/3)%1);ctx.globalAlpha=.55*(1-t);cir(x+Math.sin(t*5+k)*4,y-t*30,2.5+t*5,c||'#fff',0)}ctx.globalAlpha=1};
function alive(k,x,y,s,now){
  g=ctx;const t=now/1000;
  if(k==='grill'||k==='oven')smoke(k==='oven'?x-6*(1+s*.05):x,y-(k==='oven'?52*(1+s*.05):30),now,'#f4f4f4');
  if(k==='tubs')smoke(x,y-18,now);if(k==='barrel')smoke(x+17,y-54*(1+s*.025),now);
  if(k==='hut'&&s>=3)smoke(x+(50+s*6)*.2+4,y-((s>=4?2:1)*(30+s)*(s>=4?.86:1)+28),now,'#ffffff');
  if(k==='volley'){const p=(t%1.6)/1.6;cir(x-30+60*Math.abs(p*2-1),y-34-Math.sin(((p*2)%1)*3.14)*26,4.4,'#fff')}
  if(k==='rodel'){const h=42+s*7,p=(t*.32)%1,T=[-8,-h+2,18,-h*.72,-20,-h*.5,26,-h*.28,-28,-6],f=p*4,i=Math.min(3,f|0),u=f-i;at(x+T[i*2]+(T[i*2+2]-T[i*2])*u,y+T[i*2+1]+(T[i*2+3]-T[i*2+1])*u-3,1,()=>{box(-6,-3,12,5,2,'#ef476f');cir(0,-6,3.2,'#f6d3b5')})}
  if(k==='climb'){const h=(46+s*8)*.62,p=Math.abs((t*.12)%2-1);at(x-14,y-10-h*p,.7,()=>person({sk:'#d9a273',ha:'#2b1d14',sh:'#ffd166',pa:'#3a4a6b'},t*5,1))}
  if(k==='cable'){const h=56+s*5,p=Math.abs((t*.07)%2-1),x0=x-28,y0=y-h,x1=x-130,y1=y-h-46;lin([x0,y0,x1,y1],1.6);const X=x0+(x1-x0)*p,Y=y0+(y1-y0)*p;lin([X,Y,X,Y+7],1.8);box(X-10,Y+7,20,15,4,'#ef476f');box(X-7,Y+10,14,6,2,'#a9def9',1.1)}
  if(k==='light'&&nightA()>.15){const h=50+s*11+11,an=t*.9;ctx.save();ctx.globalAlpha=.3;ctx.fillStyle='#fff3b0';for(const o of[0,Math.PI]){const d=Math.cos(an+o);ctx.beginPath();ctx.moveTo(x,y-h);ctx.lineTo(x+d*190,y-h-20);ctx.lineTo(x+d*190,y-h+26);ctx.fill()}ctx.restore()}
  if(k==='stage'&&s>=2){for(let i=0;i<Math.min(3,s-1);i++)at(x-16+i*16,y-11,.85,()=>person({sk:SK[i],ha:HA[i+1],sh:['#ffd166','#ef476f','#4cc9f0'][i],pa:'#2d2d3a'},t*7+i,1));const p=(t*.7)%1;ctx.globalAlpha=1-p;ctx.fillStyle='#fff';ctx.font='700 14px system-ui';ctx.textAlign='center';ctx.fillText('♪',x+24+Math.sin(p*6)*5,y-44-p*30);ctx.fillText('♫',x-26-Math.sin(p*6)*5,y-54-((p+.5)%1)*26);ctx.globalAlpha=1}
  if(k==='pool'){const a=t*.8;at(x+Math.cos(a)*18,y-14+Math.sin(a)*5,1,()=>{cir(0,-3,4,'#eec09a');box(-7,0,14,3,1.5,'#fff',0)})}
  if(k==='play')at(x-24+Math.sin(t*2.4)*6,y-13-Math.abs(Math.sin(t*2.4))*2,.62,()=>person({sk:'#f6d3b5',ha:'#c98a3d',sh:'#4cc9f0',pa:'#6b4a3a'},0,0));
  if(k==='boats'){const X=x-24+Math.sin(t*.6)*16;at(X,y-6+Math.sin(t*2)*.8,.7,()=>{cir(0,-13,4,'#eec09a');box(-4,-10,8,8,2,'#ffd166');g.beginPath();g.moveTo(-17,-6);g.quadraticCurveTo(0,0,17,-6);g.quadraticCurveTo(12,4,0,4);g.quadraticCurveTo(-12,4,-17,-6);fs('#e36414')})}
}
/* ---------- Schieben und Tippen in der Szene ---------- */
{let d=null,moved=false;
cv.addEventListener('pointerdown',e=>{moved=false;d={x:e.clientX,y:e.clientY,c:cam,m:0,vx:0,t:e.timeStamp};camT=null;try{cv.setPointerCapture(e.pointerId)}catch(_){}});
cv.addEventListener('pointermove',e=>{if(!d)return;const dx=e.clientX-d.x;if(Math.abs(dx)>7)d.m=1,moved=true;if(d.m){const n=d.c-dx/K;d.vx=n-cam;cam=n;clampCam()}});
const up=e=>{if(!d)return;const o=d;d=null;if(o.m)camT=cam+o.vx*9};
/* erst beim click öffnen, sonst trifft derselbe Fingertipp gleich das neue Blatt */
cv.addEventListener('click',e=>{if(moved)return;
  const r=cv.getBoundingClientRect(),x=(e.clientX-r.left)/K+cam,y=(e.clientY-r.top)/K-OY;
  const gu=guests.find(q=>Math.abs(q.x-x)<11&&y<q.y+5&&y>q.y-32);if(gu){bubbles=bubbles.filter(b=>b.o!==gu);const w=weather();say(gu,pick(w==='regen'||w==='sturm'?SAY.r:isNight()?SAY.n:SAY.d));return}
  const i=POS.findIndex(p=>Math.abs(p[0]-x)<78&&y<p[1]+44&&y>p[1]-80);if(i>=0)openStation(i)});
cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up)}
