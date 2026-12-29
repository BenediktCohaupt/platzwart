/* ==================== 3b. Material und Licht ====================
   Alles läuft auf der normalen 2D-Fläche, ohne Zusatzbibliothek. QL ist die Qualitätsstufe (2 voll, 1 mittel, 0 sparsam)
   und sinkt von selbst, wenn das Gerät nicht mitkommt. */
const NOSNOW=/^(m_|v_|g\d|u\d|w\d|mond|wolke|tanne2|schneemann|holz|feuer|lampe|tubs)/, LIT=/^(tents|domes|barrel|campers|hut|bar)$/;
const hexA=(h,a)=>h+Math.round(Math.max(0,Math.min(1,a))*255).toString(16).padStart(2,'0');
/* Weicher Lichtfleck */
function lightAt(x,y,r,col,al){const k='lf'+col,s=sprite(k,64,32,32,()=>{const G=g.createRadialGradient(0,0,0,0,0,31);G.addColorStop(0,col);G.addColorStop(.35,hexA(col,.42));G.addColorStop(1,hexA(col,0));g.fillStyle=G;g.fillRect(-32,-32,64,64)});ctx.globalAlpha=al;ctx.drawImage(s.c,x-r,y-r,r*2,r*2);ctx.globalAlpha=1}
/* Ambient Occlusion: weicher dunkler Fleck dort, wo etwas den Boden berührt */
function aoAt(x,y,w){const s=sprite('ao',64,32,32,()=>{const G=g.createRadialGradient(0,0,0,0,0,31);G.addColorStop(0,'#141a30b0');G.addColorStop(.5,'#141a3055');G.addColorStop(1,'#141a3000');g.fillStyle=G;g.fillRect(-32,-32,64,64)});ctx.drawImage(s.c,x-w/2,y-w*.16,w,w*.32)}
/* Schneehaube: oberer Rand jedes Bildes wird weiß (Bild minus nach unten verschobenes Bild) */
function snowCap(i,W,H){const q=K*DPR,c=document.createElement('canvas');c.width=Math.ceil(W*q);c.height=Math.ceil(H*q);const x=c.getContext('2d'),d=Math.max(2,Math.min(5.5,H*.07))*q;x.drawImage(i,0,0,c.width,c.height);x.globalCompositeOperation='source-in';const G=x.createLinearGradient(0,0,0,c.height);G.addColorStop(0,'#ffffff');G.addColorStop(1,'#dbe8fb');x.fillStyle=G;x.fillRect(0,0,c.width,c.height);x.globalCompositeOperation='destination-out';x.drawImage(i,0,d,c.width,c.height);g.globalAlpha=.94;g.drawImage(c,-W/2,-H,W,H);g.globalAlpha=1}
const cloudS=dark=>{const i=im('wolke0');if(!i)return null;return sprite('wo'+dark,92,62,2,()=>{const W=88,H=W*i.naturalHeight/i.naturalWidth;g.drawImage(i,-W/2,-H,W,H);if(dark){g.globalCompositeOperation='source-atop';g.fillStyle='#5b6680a0';g.fillRect(-50,-60,100,80)}})};

/* ---------- Boden: Rauschen als Höhenbild, daraus Licht und Schatten (Normal Map) ---------- */
function noiseTex(a){
  const W=530,H=176,c=document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d'),I=x.createImageData(W,H),D=I.data,P=new Float32Array(4096);let sd=a*131+7;for(let i=0;i<4096;i++)P[i]=(sd=sd*16807%2147483647)/2147483647;
  const v=(X,Y)=>{const i=Math.floor(X),j=Math.floor(Y),f=X-i,h=Y-j,u=f*f*(3-2*f),w=h*h*(3-2*h),p=(m,n)=>P[(m&63)+((n&63)<<6)];return(p(i,j)*(1-u)+p(i+1,j)*u)*(1-w)+(p(i,j+1)*(1-u)+p(i+1,j+1)*u)*w};
  const Hh=(X,Y)=>{let h=v(X*.022,Y*.05)*1+v(X*.06+9,Y*.13)*.45+v(X*.19,Y*.36)*.18;if(a===1)h+=Math.sin(Y*.55+v(X*.03,Y*.05)*9)*.07;if(a===2)h*=1.25;return h+v(X*.7,Y*.8)*(a===2?.05:.07)};
  const F=new Float32Array(W*H);for(let y=0;y<H;y++)for(let X=0;X<W;X++)F[y*W+X]=Hh(X,y);
  const lite=[[232,255,170],[255,250,222],[255,255,255],[252,246,176]][a],dark=[[30,84,40],[150,104,40],[88,120,188],[104,98,30]][a],gain=[3.4,4.6,5.5,3.4][a];
  for(let y=0;y<H;y++)for(let X=0;X<W;X++){const i=y*W+X,dx=F[y*W+Math.min(W-1,X+1)]-F[y*W+Math.max(0,X-1)],dy=F[Math.min(H-1,y+1)*W+X]-F[Math.max(0,y-1)*W+X],l=(dy*1.1-dx*.7)*gain+(F[i]-.82)*.5,C=l>0?lite:dark,e=Math.min(1,y/10);D[i*4]=C[0];D[i*4+1]=C[1];D[i*4+2]=C[2];D[i*4+3]=Math.min(l>0?[62,90,200,62][a]:[46,64,84,46][a],Math.abs(l)*(l>0?200:150))*e}
  x.putImageData(I,0,0);return c}
let NT={};
function land(a){
  const T=THEME[a];let sd=a*97+13;const R=()=>(sd=(sd*16807)%2147483647)/2147483647;
  const H=im('h'+a);if(H){const[x,y,w,h]=hBox(a,H);g.drawImage(H,x,y,w,h)}
  g.beginPath();g.moveTo(-10,WH+10);g.lineTo(-10,138);for(let x=0;x<=WW+60;x+=60)g.quadraticCurveTo(x-30,a===1?129:131,x,137);g.lineTo(WW+10,WH+10);g.closePath();fs(T.gr,2);
  g.save();g.clip();g.imageSmoothingQuality='high';g.drawImage(NT[a]||(NT[a]=noiseTex(a)),0,132,WW,WH-132);
  /* Schatten der Baumreihe am hinteren Rand */const S0=g.createLinearGradient(0,134,0,186);S0.addColorStop(0,a===2?'#4a68a855':'#12301f66');S0.addColorStop(1,'#12301f00');g.fillStyle=S0;g.fillRect(-10,130,WW+20,60);g.restore();
  const free=(x,y)=>!COL.some(c=>Math.abs(x-c)<112&&(y>150&&y<248||y>280&&y<420))&&!(x<92&&y>330);
  if(a!==2)for(let i=0;i<260;i++){const x=R()*WW,y=148+R()*280;if(a===1)ell(x,y,1.5,.9,'#c9a55e',0);else{lin([x-3,y,x-4,y-5],1.4,T.gr2);lin([x,y,x,y-7],1.4,shade(T.gr2,.88));lin([x+3,y,x+4,y-5],1.4,T.gr2);if(i%8===0&&free(x,y))flower(x+7,y-2,['#fff','#ffd166','#ff8fab','#b794f6'][i/8%4|0])}}
  else for(let i=0;i<120;i++){const x=R()*WW,y=150+R()*285;g.fillStyle='#ffffff';g.fillRect(x,y,1.3,1.3)} // Eiskristalle
  /* Wege: eingetreten, also oben dunkle und unten helle Kante */
  g.lineCap=g.lineJoin='round';const W=[[[24,PY,WW-20,PY],28],[[GX,PY,GX,452],22]];COL.forEach(x=>W.push([[x,PY,x,214],20],[[x-115,PY,x-115,FY+4,x+115,FY+4,x+115,PY],19]));
  const off=(p,d)=>p.map((v,i)=>i%2?v+d:v),dk=shade(T.path,a===2?.72:.62);
  W.forEach(([p,w])=>lin(off(p,1.6),w+4,a===2?'#ffffff':shade(T.gr,1.13)));W.forEach(([p,w])=>lin(p,w+3,dk));W.forEach(([p,w])=>lin(off(p,1.6),w-.5,T.path));W.forEach(([p,w])=>lin(off(p,2.6),w*.55,shade(T.path,a===2?1.06:1.04)));
  const onPath=()=>{const k=R();return k<.5?[24+R()*(WW-48),PY-10+R()*20]:k<.8?[LX[R()*5|0]-7+R()*14,PY+R()*150]:[104+R()*920,FY-4+R()*15]};
  for(let i=0;i<230;i++){const[x,y]=onPath(),r=.6+R()*1.5;ell(x,y+.8,r*1.2,r*.7,'#ffffff66',0);ell(x,y,r*1.2,r*.7,shade(T.path,.7+R()*.14),0)}
  road(a,R)}
const flower=(x,y,c)=>{lin([x,y+4,x,y],1,'#3e8e41');for(let k=0;k<5;k++)ell(x+Math.cos(k*1.257)*1.6,y+Math.sin(k*1.257)*1.6,1.25,1.25,c,0);ell(x,y,1,1,'#f4a62a',0)};
function road(a,R){
  const t=446,b=WH+10,sn=a===2;g.fillStyle=sn?'#aeb9cc':'#565d6d';g.fillRect(-10,t,WW+20,b-t);
  for(let i=0;i<1500;i++){g.fillStyle=R()<.5?'#ffffff16':'#00000022';g.fillRect(R()*WW,t+R()*(b-t),1+R()*1.6,1)} // raue Oberfläche
  if(!sn)for(let x=0;x<WW;x+=46){box(x,464,22,2.6,1,'#e9ecf2',0);g.fillStyle='#565d6d66';for(let k=0;k<4;k++)g.fillRect(x+R()*22,464,1.5,2.6)}
  /* Reifenspuren: Rille mit dunkler Ober- und heller Unterkante, dazu das Profil */
  for(const y of sn?[454,459,470,475]:[468,475]){const d=sn?'#6f7f9d':'#474d5b',l=sn?'#f3f8ff':'#6b7384';g.globalAlpha=sn?1:.5;g.fillStyle=d;g.fillRect(-10,y,WW+20,sn?2.6:3);g.fillStyle=l;g.fillRect(-10,y+(sn?2.6:3),WW+20,1);if(sn){g.fillStyle='#8e9dba';for(let x=0;x<WW;x+=4)g.fillRect(x+(y%2?2:0),y,1.8,2.6)}g.globalAlpha=1}
  if(sn)for(let i=0;i<70;i++)ell(R()*WW,449+R()*32,5+R()*14,1.5+R()*2,'#f4f8ff'+(R()<.5?'99':'cc'),0);
  g.fillStyle=OL;g.fillRect(-10,t-1.2,WW+20,2);g.fillStyle=sn?'#ffffff':'#8b93a4';g.fillRect(-10,t+.8,WW+20,1.8);
  const G=g.createLinearGradient(0,t,0,t+12);G.addColorStop(0,'#0a102044');G.addColorStop(1,'#0a102000');g.fillStyle=G;g.fillRect(-10,t+2,WW+20,12)}
const hBox=(a,H)=>{const h=a===0?156:WW*H.naturalHeight/H.naturalWidth,w=h*H.naturalWidth/H.naturalHeight;return[(WW-w)/2,146-h,w,h]};
/* Bäume nur hinter der letzten Anlage: Sie verdecken nie Wege, Gäste oder Schilder */
function backTrees(a){const T=THEME[a],i=im(T.tree);if(!i)return;let sd=a*51+5;const R=()=>(sd=(sd*16807)%2147483647)/2147483647,[lo,hi]=T.th;const L=[];for(let k=0;k<24;k++)L.push([k*46-6+R()*24,150+R()*9,(lo+R()*(hi-lo))*.82]);
  L.sort((x,y)=>x[1]-y[1]);const o=ctx;for(const[x,y,h]of L){const w=h*i.naturalWidth/i.naturalHeight,G=g.createRadialGradient(x,y*4,0,x,y*4,w*.62);G.addColorStop(0,'#101a3088');G.addColorStop(1,'#101a3000');g.save();g.scale(1,.25);g.fillStyle=G;g.fillRect(x-w,y*4-w,w*2,w*2);g.restore();g.drawImage(i,x-w/2,y-h,w,h)}}
/* Eingangstor: steht vorn, Gäste gehen darunter durch und nie über das Schild */
function gate(a){const s=pic('tor',0,80);if(!s)return;aoAt(GX-28,441,30);aoAt(GX+28,441,30);put(s,GX,441);const y=441-s.up*.73;ctx.font='800 9px -apple-system,system-ui,sans-serif';ctx.textAlign='center';ctx.lineWidth=2.4;ctx.strokeStyle='#3a2413';ctx.strokeText('CAMPING',GX,y);ctx.fillStyle='#fff3d6';ctx.fillText('CAMPING',GX,y)}

/* ---------- Planare Spiegelung: das Ufer steht kopf im Wasser, die Zeilen wackeln mit den Wellen ---------- */
let RC=null;
function reflect(a,L,now){
  const H=im('h'+a),M=im('r'+a);if(!H||!M)return;const[hx,hy,hw,hh]=hBox(a,H),y0=a===0?hy+hh*.685:hy+hh*.545,y1=138,q=K*DPR*.6,w=Math.ceil(VW*q),h=Math.ceil((y1-y0)*q);
  if(!RC)RC=document.createElement('canvas');if(RC.width!==w||RC.height!==h){RC.width=w;RC.height=h}const x=RC.getContext('2d'),lq=L.c.width/WW,mo=calm.matches?0:now;
  x.globalCompositeOperation='source-over';const G=x.createLinearGradient(0,0,0,h);G.addColorStop(0,SK[0]);G.addColorStop(1,SK[1]);x.fillStyle=G;x.fillRect(0,0,w,h);
  const st=1.5;for(let y=0;y<y1-y0;y+=st){const sy=y0-y*1.35-st;if(sy<-9)break;const dx=Math.sin(mo/520+y*1.15)*(.5+y*.09)+Math.sin(mo/310+y*.4)*.5;x.drawImage(L.c,Math.max(0,cam)*lq,(sy+10)*lq,VW*lq,st*lq,dx*q,y*q,w,st*q+1)}
  /* Sonne oder Mond glitzert auf dem Wasser */
  x.globalCompositeOperation='lighter';const X=(SUN.x-cam)*q,ev=SUN.moon||SUN.sx>.72||SUN.sx<.18;x.fillStyle=SUN.moon?'#cfdcff':ev?'#ff9d55':'#fff2c0';for(let k=0;k<16;k++){const y=(k+.5)/16*h,W=(4+k*1.3)*q*(.6+.5*Math.sin(mo/230+k*2.1));x.globalAlpha=(.5-cloudA*.38)*(.5+.5*Math.sin(mo/170+k*1.7));x.beginPath();x.ellipse(X+Math.sin(mo/400+k)*3*q,y,Math.max(.5,W),Math.max(.5,.7*q),0,0,7);x.fill()}x.globalAlpha=1;
  x.globalCompositeOperation='destination-in';const mk=M.naturalWidth/hw;x.drawImage(M,(cam-hx)*mk,(y0-hy)*mk,VW*mk,(y1-y0)*mk,0,0,w,h);x.globalCompositeOperation='source-over';
  ctx.globalAlpha=a===0?.5:.42;ctx.drawImage(RC,cam,y0,VW,y1-y0);ctx.globalAlpha=1}

/* ---------- Boden, der sich ändert: Wolkenschatten, Pfützen, Eis, Fußspuren ---------- */
const PUD=[[170,279,24],[392,273,19],[610,280,28],[846,274,22],[300,434,17],[540,436,20],[760,433,16],[104,350,9],[230,470,34],[520,476,28],[820,469,38]];
function ground(a,now,dt){
  const n=nightA();
  if(QL>1&&n<.2)for(let k=0;k<3;k++){const x=((k*430+now*.007)%(WW+500))-250;if(vis(x)||vis(x+180)||vis(x-180)){const s=sprite('ws',64,32,32,()=>{const G=g.createRadialGradient(0,0,4,0,0,31);G.addColorStop(0,'#1b2a4a');G.addColorStop(.55,'#1b2a4aaa');G.addColorStop(1,'#1b2a4a00');g.fillStyle=G;g.fillRect(-32,-32,64,64)});ctx.globalAlpha=.13;ctx.drawImage(s.c,x-170,190+k*70,340,110);ctx.globalAlpha=1}}
  for(const t of tracks){t.l-=dt;if(!vis(t.x))continue;ctx.globalAlpha=Math.min(.5,t.l/12);ctx.fillStyle=a===2?'#7d93bd':'#b08a48';ctx.beginPath();ctx.ellipse(t.x,t.y,2,1.2,0,0,7);ctx.fill();ctx.fillStyle='#ffffff';ctx.globalAlpha*=.7;ctx.fillRect(t.x-1.6,t.y+1.1,3.2,.7)}ctx.globalAlpha=1;tracks=tracks.filter(t=>t.l>0);
  /* Roughness: Eis und Pfützen spiegeln den Himmel, der Rest bleibt matt */
  const ice=a===2,am=ice?.75:wetA;if(am>.04&&QL>0){for(const[x,y,r]of PUD){if(!vis(x))continue;const G=ctx.createLinearGradient(0,y-r*.25,0,y+r*.25);G.addColorStop(0,SK[1]);G.addColorStop(1,SK[0]);ctx.globalAlpha=am*(ice?.5:.62);ctx.beginPath();ctx.ellipse(x,y,r*(.6+am*.4),r*.23*(.6+am*.4),0,0,7);ctx.fillStyle=G;ctx.fill();ctx.lineWidth=1;ctx.strokeStyle=ice?'#ffffff':'#2a344e';ctx.globalAlpha*=.6;ctx.stroke();
      const sp=Math.max(-1,Math.min(1,(SUN.x-x)/VW));ctx.globalAlpha=am*.85*(1-Math.abs(sp)*.6);ctx.fillStyle='#fff';ctx.beginPath();ctx.ellipse(x+sp*r*.5,y-r*.07,r*.3,r*.035+.5,0,0,7);ctx.fill();
      if(rainA>.3&&!ice&&!calm.matches){const p=(now/900+x*.13)%1;ctx.globalAlpha=(1-p)*.7*rainA;ctx.strokeStyle='#fff';ctx.lineWidth=.9;ctx.beginPath();ctx.ellipse(x+Math.sin(x+Math.floor(now/900+x*.13))*r*.4,y,p*r*.45,p*r*.13,0,0,7);ctx.stroke()}}
    if(!ice){ctx.globalAlpha=wetA*.3;const G=ctx.createLinearGradient(0,446,0,WH);G.addColorStop(0,'#ffffff00');G.addColorStop(.5,SK[0]);G.addColorStop(1,'#ffffff00');ctx.fillStyle=G;ctx.fillRect(cam-5,447,VW+10,WH-440)}ctx.globalAlpha=1}
}
/* ---------- Weiche Schlagschatten in Sonnenrichtung ---------- */
function shSprite(s){const k='sh'+s.k;let h=sprites.get(k);if(h)return h;const f=.5,q=s.c.width/s.w*f,p=6,c=document.createElement('canvas');c.width=Math.ceil((s.w+p*2)*q);c.height=Math.ceil((s.h+p*2)*q);const x=c.getContext('2d');x.shadowColor='#131a33';x.shadowBlur=2.6*q;x.shadowOffsetX=5000;x.drawImage(s.c,p*q-5000,p*q,s.w*q,s.h*q);h={c,w:s.w+p*2,up:s.up+p,h:s.h+p*2};sprites.set(k,h);return h}
function castShadows(L){
  const n=nightA(),al=(n>.45?.12:.34*(1-n*1.2))*(1-cloudA*.62);const k=(.5-SUN.sx)*1.7,len=.22+Math.abs(.5-SUN.sx)*.62;
  for(const[s,x,y,w]of L)aoAt(x,y,s.w*(w>1?1.12:1.25));
  if(QL<1||al<.03)return;ctx.globalAlpha=al;for(const[s,x,y]of L){const h=shSprite(s);ctx.save();ctx.translate(x,y-1);ctx.transform(1,0,-k,-len,0,0);ctx.drawImage(h.c,-h.w/2,-h.up,h.w,h.h);ctx.restore()}
  ctx.fillStyle='#131a33';for(const o of guests)if(vis(o.x)){ctx.save();ctx.translate(o.x,o.y);ctx.transform(1,0,-k,-len,0,0);ctx.beginPath();ctx.ellipse(0,-19*o.s,6,19*o.s,0,0,7);ctx.fill();ctx.restore()}ctx.globalAlpha=1}

/* ---------- Fahrzeug mit Bewegungsunschärfe und Spiegelung auf nasser Straße ---------- */
function carDraw(c,now){
  const s=pic('v_'+c.k,0,c.k==='bus'?128:c.k==='auto'?112:92),y=ROAD+8;if(!s)return;const b=c.v>5?Math.sin(now/55)*.5:0;c.hw=s.w/2;aoAt(c.x,y+1,s.w*1.1);
  const gl=S.area===2?.16:wetA*.34;if(gl>.03&&QL>0){ctx.save();ctx.globalAlpha=gl;ctx.translate(c.x,y+1);ctx.scale(1,-.42);put(s,0,0);ctx.restore()}
  if(QL>0&&c.v>60&&!calm.matches){const f=c.v/VMAX;for(let k=5;k>0;k--){ctx.globalAlpha=.13*f*(1-k/7);put(s,c.x-k*5*f,y+3)}ctx.globalAlpha=.35*f;ctx.strokeStyle='#fff';ctx.lineWidth=1.1;ctx.beginPath();for(const[h,l]of[[8,46],[19,62],[29,38]]){const X=c.x-s.w/2-4-(now/9+h*7)%14;ctx.moveTo(X,y-h);ctx.lineTo(X-l*f,y-h)}ctx.stroke();ctx.globalAlpha=1}
  put(s,c.x,y+3+b)}

/* ---------- Regen, Schnee, Funken, Glühwürmchen ---------- */
let amb=[];
function weatherFx(a,now,dt){
  const st=weather()==='sturm';
  if(a===2&&!calm.matches){const n=Math.round((QL>1?46:22)*(1+rainA*2.2));for(let k=0;k<n;k++){const z=.5+(k%5)*.16,x=cam+((k*97.3+now*(st?.22:.012)*z+Math.sin(now/900+k)*9)%(VW+40)+VW+40)%(VW+40)-20,y=-OY+(k*53.9+now*(.028+.03*rainA)*z)%VH;ctx.globalAlpha=.55+.4*z;ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(x,y,z*1.9,0,7);ctx.fill()}ctx.globalAlpha=1}
  else if(rainA>.02){ctx.strokeStyle='rgba(222,238,255,'+.55*rainA+')';ctx.lineWidth=1.1;ctx.beginPath();const n=calm.matches?0:st?140:80;for(let k=0;k<n;k++){const z=.7+(k%4)*.16,x=cam+((k*97.3+now*(st?.5:.12))%(VW+60))-30,y=-OY+((k*53.9+now*.66*z)%(VH));ctx.moveTo(x,y);ctx.lineTo(x-(st?-9:-2.5)*z,y+12*z)}ctx.stroke()}
  if(rainA>.02){ctx.fillStyle='rgba(40,55,90,'+(st?.26:a===2?.08:.15)*rainA+')';ctx.fillRect(cam-5,-OY-2,VW+10,VH+4)}
  if(QL>0&&!calm.matches){const n=nightA();if(n>.3&&(a===0||a===3)&&rainA<.2)for(let k=0;k<16;k++){const x=cam+(k*61.7)%VW+Math.sin(now/1900+k*2)*22,y=170+(k*47)%240+Math.sin(now/1300+k)*14,b=.5+.5*Math.sin(now/420+k*1.9);lightAt(x,y,7,'#e8ff8a',b*.9)}
    else if(n<.1&&rainA<.2&&(a===0||a===3))for(let k=0;k<9;k++){const p=(now/(9000+k*700)+k*.13)%1;ctx.globalAlpha=.55*Math.sin(p*3.14);ctx.fillStyle=a===3?'#fff2c4':'#fff';ctx.beginPath();ctx.arc(cam+((k*83+p*140)%VW),190+(k*53)%220-p*40,1.3,0,7);ctx.fill()}ctx.globalAlpha=1}
}
/* ---------- Licht über der Szene ---------- */
const GR=[[0,'#ffb877',.26],[.12,'#fff3d2',.24],[.55,'#fff3d2',.24],[.66,'#ff7f3f',.36],[.78,'#5f74e8',.2],[.95,'#5f74e8',.2],[1,'#ffb877',.26]];
const full=()=>ctx.fillRect(cam-5,-OY-2,VW+10,VH+4);
function litS(s){const k='li'+s.k;let h=sprites.get(k);if(h)return h;const c=document.createElement('canvas');c.width=s.c.width;c.height=s.c.height;const x=c.getContext('2d');x.drawImage(s.c,0,0);x.globalCompositeOperation='source-atop';const G=x.createRadialGradient(c.width/2,c.height*.72,0,c.width/2,c.height*.72,c.width*.5);G.addColorStop(0,'#ffc766');G.addColorStop(.5,'#ff9238c0');G.addColorStop(1,'#ff7a2000');x.fillStyle=G;x.fillRect(0,0,c.width,c.height);x.globalCompositeOperation='destination-in';const m=x.createRadialGradient(c.width/2,c.height*.72,0,c.width/2,c.height*.72,c.width*.5);m.addColorStop(0,'#000');m.addColorStop(1,'#0000');x.fillStyle=m;x.fillRect(0,0,c.width,c.height);h={c,w:s.w,up:s.up,h:s.h};sprites.set(k,h);return h}
function lightPass(a,now,dt,lights,lits,off){
  const n=nightA(),t=dayT();
  /* Nacht als Multiplikation: dunkel, aber mit vollem Kontrast */if(n>.01){ctx.globalCompositeOperation='multiply';ctx.fillStyle=mix('#ffffff',a===2?'#8593cf':'#5d6ba3',Math.min(1,n/.52));full();ctx.globalCompositeOperation='source-over'}if(off&&n<=.12){ctx.fillStyle='#10143e55';full()}
  ctx.globalCompositeOperation='screen';
  if(!off&&n>.12){const f=(n-.1)*1.6;
    /* Subsurface Scattering: Zelte, Kuppeln und Schnee leuchten von innen */
    if(QL>0)for(const[s,x,y]of lits){ctx.globalAlpha=Math.min(.6,f*.9);put(litS(s),x,y)}
    const G=glowS();for(const l of lights){const r=62*l[2]*(a===2?1.3:1)*(l[3]?1+.08*Math.sin(now/90+l[0]):1);ctx.globalAlpha=Math.min(l[2]===1.5?.4:.62,f);ctx.drawImage(G.c,l[0]-r,l[1]-r,r*2,r*2);if(l[2]===.8&&QL>1){ctx.globalAlpha=Math.min(.5,f*.7);ctx.drawImage(G.c,l[0]-r*.9,l[1]+4,r*1.8,r*.6)}}ctx.globalAlpha=1}
  /* Volumetrisches Licht: Scheinwerferkegel, dazu Sonnenstrahlen am Morgen und Abend */
  const hl=Math.max(n>.1?1:0,rainA*.8);if(hl>.1&&QL>0)for(const c of cars){if(!vis(c.x))continue;const x=c.x+(c.hw||46)-5,y=ROAD-3,G=ctx.createLinearGradient(x,0,x+150,0);G.addColorStop(0,'rgba(255,240,190,'+.75*hl+')');G.addColorStop(.4,'rgba(255,232,170,'+.28*hl+')');G.addColorStop(1,'rgba(255,232,170,0)');ctx.fillStyle=G;ctx.beginPath();ctx.moveTo(x,y-3);ctx.lineTo(x+150,y-26);ctx.lineTo(x+150,y+16);ctx.lineTo(x,y+3);ctx.fill();lightAt(x,y,15,'#fff3cf',hl);lightAt(c.x-(c.hw||46)+4,y,11,'#ff4a3a',hl*.8)}
  const low=t<.17?1-Math.abs(t-.08)/.09:t>.52&&t<.76?1-Math.abs(t-.65)/.12:0,ray=Math.max(0,low)*(1-cloudA*.75);
  if(ray>.05&&QL>1&&!calm.matches)for(let k=0;k<6;k++){const an=(k-2.5)*.27+(.5-SUN.sx)*.9+Math.sin(now/4200+k)*.03,L=430,x2=SUN.x+Math.sin(an)*L,y2=SUN.y+Math.cos(an)*L,w=16+k%3*11,G=ctx.createLinearGradient(SUN.x,SUN.y,x2,y2);G.addColorStop(0,'rgba(255,196,120,0)');G.addColorStop(.3,'rgba(255,196,120,'+.26*ray+')');G.addColorStop(1,'rgba(255,180,100,0)');ctx.fillStyle=G;ctx.beginPath();ctx.moveTo(SUN.x-3,SUN.y);ctx.lineTo(x2-w,y2);ctx.lineTo(x2+w,y2);ctx.lineTo(SUN.x+3,SUN.y);ctx.fill()}
  if(!SUN.moon&&QL>0)lightAt(SUN.x,SUN.y+30,240,low>.2?'#ff9a4d':'#ffe9b0',(low>.2?.34:.16)*(1-cloudA*.7));
  /* Farbstimmung: Himmelsfarbe färbt die ganze Szene, Ränder leicht dunkler */
  if(QL>0){let i=0;while(i<GR.length-2&&t>=GR[i+1][0])i++;const u=(t-GR[i][0])/(GR[i+1][0]-GR[i][0]);ctx.globalCompositeOperation='soft-light';ctx.globalAlpha=GR[i][2]+(GR[i+1][2]-GR[i][2])*u;ctx.fillStyle=mix(GR[i][1],GR[i+1][1],u);full();
    if(QL>1&&rainA>.05){ctx.globalCompositeOperation='saturation';ctx.globalAlpha=.28*rainA;ctx.fillStyle='#808080';full()}
    ctx.globalCompositeOperation='source-over';ctx.globalAlpha=1;const v=sprite('vig',64,32,32,()=>{const G=g.createRadialGradient(0,3,25,0,3,48);G.addColorStop(0,'#0a0f2400');G.addColorStop(1,'#0a0f2458');g.fillStyle=G;g.fillRect(-32,-32,64,64)});ctx.drawImage(v.c,cam-2,-OY-1,VW+4,VH+2)}
  ctx.globalCompositeOperation='source-over';ctx.globalAlpha=1}
/* Qualität selbst regeln: ruckelt es über 2 Sekunden, eine Stufe sparsamer */
let qT=0,qN=0;
function quality(d){if(S.eco){if(QL){QL=0;resize()}return}if(d>.2)return;qT+=d;qN++;if(qT>2.5){const m=qT/qN;qT=qN=0;if(m>.04&&QL>0){QL--;resize()}}}
