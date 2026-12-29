/* ==================== 2. Zeichnen: alles Vektor mit klarem Umriss, scharf in jeder Größe ==================== */
const OL='#2b2333';
let g=null; // aktueller 2D-Kontext
const fs=(f,w)=>{if(f){g.fillStyle=f;g.fill()}if(w!==0){g.strokeStyle=OL;g.lineWidth=w||1.7;g.stroke()}};
const poly=(p,f,w)=>{g.beginPath();for(let i=0;i<p.length;i+=2)i?g.lineTo(p[i],p[i+1]):g.moveTo(p[0],p[1]);g.closePath();fs(f,w)};
const box=(x,y,w,h,r,f,lw)=>{g.beginPath();g.roundRect(x,y,w,h,r);fs(f,lw)};
const cir=(x,y,r,f,w)=>{g.beginPath();g.arc(x,y,r,0,7);fs(f,w)};
const ell=(x,y,a,b,f,w)=>{g.beginPath();g.ellipse(x,y,a,b,0,0,7);fs(f,w)};
const lin=(p,w,c)=>{g.beginPath();for(let i=0;i<p.length;i+=2)i?g.lineTo(p[i],p[i+1]):g.moveTo(p[0],p[1]);g.strokeStyle=c||OL;g.lineWidth=w||1.7;g.stroke()};
const rod=(p,w,c)=>{lin(p,w+2.6,OL);lin(p,w,c)}; // Stange mit Umriss
const shade=(hex,k)=>{const n=parseInt(hex.slice(1),16),f=v=>Math.max(0,Math.min(255,Math.round(v*k)));return'rgb('+f(n>>16)+','+f(n>>8&255)+','+f(n&255)+')'};
const at=(x,y,s,fn)=>{g.save();g.translate(x,y);g.scale(s,Math.abs(s));fn();g.restore()};
const shadow=(w,h)=>ell(0,0,w,h||w*.26,'#1a203024',0);

/* ---------- Symbole auf Schildern ---------- */
const ICON={
  eis(){poly([-4,0,4,0,0,9],'#e0a458',1.2);cir(0,-3,4.6,'#ff9ebb',1.2)},
  tropfen(){g.beginPath();g.moveTo(0,-8);g.quadraticCurveTo(8,2,0,6);g.quadraticCurveTo(-8,2,0,-8);fs('#4aa8e0',1.2)},
  boot(){g.beginPath();g.moveTo(-8,0);g.lineTo(8,0);g.quadraticCurveTo(5,7,0,7);g.quadraticCurveTo(-5,7,-8,0);fs('#e36414',1.2);poly([0,-9,0,-1,7,-1],'#fff',1.2)},
  fisch(){ell(-1,0,6,4,'#ff8c5a',1.2);poly([4,0,9,-4,9,4],'#ff8c5a',1.2);cir(-4,-1,.8,OL,0)},
  welle(){lin([-8,3,-4,-3,0,3,4,-3,8,3],2.6,'#1f8fb8')},
  glas(){poly([-5,-7,5,-7,3,6,-3,6],'#ffd166',1.2);lin([1,-7,5,-11],1.4,'#e63946')},
  kaese(){poly([-8,4,8,4,8,-1,-3,-6],'#ffd23f',1.2);cir(2,1,1.4,'#e0a800',0);cir(-3,1,1,'#e0a800',0)},
  berg(){poly([-9,6,-2,-7,2,0,5,-3,9,6],'#7d8597',1.2);poly([-2,-7,-4.2,-3,0,-3.4],'#fff',.8)},
  rad(){cir(-5,3,3.6,'#fff',1.4);cir(5,3,3.6,'#fff',1.4);lin([-5,3,-1,-3,4,-3,5,3],1.8,'#d1495b')},
  traube(){for(const[x,y]of[[-3,-3],[3,-3],[0,-3],[-1.5,1],[1.5,1],[0,5]])cir(x,y,2.6,'#7b2d83',1)}};

/* ---------- Kleine Bauteile (Fußpunkt = 0/0) ---------- */
const PD={
  blume(){box(-9,-8,18,8,2,'#b5653a');for(const[x,y,c]of[[-6,-11,'#ff6b8b'],[0,-14,'#ffd166'],[6,-11,'#b794f6']]){lin([x,-8,x,y],1.6,'#3e8e41');cir(x,y,3.6,c,1.3);cir(x,y,1.2,'#fff7d6',0)}},
  lampe(){rod([0,0,0,-28],2,'#5b6070');box(-4,-37,8,10,2,'#ffe28a');poly([-6,-37,6,-37,0,-42],'#3b4152')},
  bank(){lin([-10,0,-10,-8],2.4);lin([10,0,10,-8],2.4);box(-13,-9,26,4,1.5,'#c98544');box(-13,-17,26,5,1.5,'#dd9a57')},
  schirm(){rod([0,0,0,-30],1.8,'#efe6d8');g.beginPath();g.moveTo(-17,-24);g.quadraticCurveTo(0,-46,17,-24);g.closePath();fs('#ff5d5d');g.beginPath();g.moveTo(-6,-24);g.quadraticCurveTo(0,-46,6,-24);g.closePath();fs('#fff')},
  stuhl(){lin([-9,0,-6,-6],2);lin([8,0,5,-6],2);poly([-11,-5,7,-5,14,-17,10,-19,4,-9,-11,-9],'#4fb3e8')},
  schild(){rod([0,0,0,-24],2,'#9a6b43');poly([-12,-24,9,-24,14,-20,9,-16,-12,-16],'#e8b878');poly([12,-14,-8,-14,-13,-11,-8,-7,12,-7],'#f3d19c')},
  fahne(){rod([0,0,0,-38],1.8,'#e9edf2');g.beginPath();g.moveTo(1,-37);g.quadraticCurveTo(9,-41,20,-36);g.lineTo(20,-25);g.quadraticCurveTo(9,-29,1,-25);g.closePath();fs('#3f8efc');cir(10,-31,3,'#fff',0)},
  busch(){cir(-7,-6,7,'#3f9b57');cir(7,-6,7,'#3f9b57');cir(0,-10,8.5,'#55b56b');box(-13,-3,26,3,1,'#3f9b57',0);cir(-3,-11,1.6,'#ff6b6b',0);cir(5,-7,1.6,'#ff6b6b',0)},
  feuer(){lin([-8,0,-5,-6],2.2);lin([8,0,5,-6],2.2);g.beginPath();g.moveTo(-6,-9);g.quadraticCurveTo(-8,-18,0,-24);g.quadraticCurveTo(9,-16,6,-9);g.closePath();fs('#ff8c2e');g.beginPath();g.moveTo(-3,-9);g.quadraticCurveTo(-3,-14,0,-17);g.quadraticCurveTo(4,-13,3,-9);g.closePath();fs('#ffe066',0);g.beginPath();g.moveTo(-11,-10);g.lineTo(11,-10);g.quadraticCurveTo(8,-3,0,-3);g.quadraticCurveTo(-8,-3,-11,-10);fs('#4a4e5c')},
  kiste(){box(-11,-9,22,9,1.5,'#e0574f');box(-8,-18,18,9,1.5,'#3a86c8');for(let x=-5;x<9;x+=4.5)box(x-1,-22,2.6,4,1,'#8fd19e',1)},
  brett(){g.save();g.rotate(.12);ell(0,-19,6,19,'#ffd166');lin([0,-36,0,-2],1.6,'#ef476f');g.restore()},
  grill(){lin([-6,0,-3,-8],2.2);lin([6,0,3,-8],2.2);g.beginPath();g.arc(0,-13,9,0,Math.PI);g.closePath();fs('#d1383d');g.beginPath();g.arc(0,-14,9,Math.PI,0);g.closePath();fs('#e8565b');lin([-2,-24,2,-24],2.4)},
  rad(){cir(-9,-7,6.4,null);cir(9,-7,6.4,null);rod([-9,-7,-3,-16,6,-16,9,-7],1.8,'#ef5d60');rod([-9,-7,0,-7,6,-16],1.8,'#ef5d60');lin([5,-20,9,-20],2.4);lin([-6,-18,0,-18],2.6)},
  zwerg(){box(-6,-10,12,10,4,'#3f7cc4');cir(0,-13,5.4,'#f6cba7');g.beginPath();g.moveTo(-5,-12);g.quadraticCurveTo(0,0,5,-12);g.closePath();fs('#fff');poly([-7,-15,7,-15,1,-30],'#e63946')},
  tisch(){lin([-9,0,-6,-11],2.4);lin([9,0,6,-11],2.4);box(-16,-6,32,3.4,1,'#c98544');box(-13,-14,26,4,1.5,'#e3a765');cir(-5,-16,2,'#fff',1.2);box(3,-20,4,6,1,'#7bd3ea',1.2)},
  fass(){g.beginPath();g.moveTo(-7,0);g.quadraticCurveTo(-12,-10,-7,-20);g.lineTo(7,-20);g.quadraticCurveTo(12,-10,7,0);g.closePath();fs('#b97a45');lin([-9,-6,9,-6],2,'#5c5f6b');lin([-9,-14,9,-14],2,'#5c5f6b');ell(0,-20,7,2.4,'#d9a066')},
  ski(){lin([-12,0,-12,-14],2);lin([12,0,12,-14],2);rod([-14,-12,14,-12],2,'#9a6b43');for(const[x,c]of[[-7,'#ef476f'],[-3,'#ef476f'],[4,'#118ab2'],[8,'#118ab2']])box(x-1.4,-32,2.8,32,1.4,c,1.2)},
  baum(){rod([0,0,0,-8],3,'#8a5a3b');poly([-12,-7,12,-7,0,-26],'#2f8f5b');poly([-9,-17,9,-17,0,-34],'#3fae70')},
  korb(){poly([-7,-15,7,-15,5,0,-5,0],'#5f9e6e');box(-8,-18,16,4,2,'#77b987')},
  boot(){g.beginPath();g.moveTo(-20,-9);g.quadraticCurveTo(0,-2,20,-9);g.quadraticCurveTo(14,0,0,0);g.quadraticCurveTo(-14,0,-20,-9);fs('#f4743b');lin([-8,-14,10,-2],2.2,'#e3c08f')},
  ring(){cir(0,-10,10,'#ff6b8b');cir(0,-10,4.6,'#ffffff');for(let i=0;i<4;i++){const a=i*1.57+.7;cir(Math.cos(a)*7.3,-10+Math.sin(a)*7.3,1.8,'#fff',0)}},
  anker(){cir(0,-26,3,null,2.4);rod([0,-22,0,-3],2.2,'#7d8ca3');rod([-6,-18,6,-18],2.2,'#7d8ca3');g.beginPath();g.arc(0,-10,9,.2,2.94);g.strokeStyle=OL;g.lineWidth=5;g.stroke();g.strokeStyle='#7d8ca3';g.lineWidth=2.4;g.stroke()},
  kuh(){for(const x of[-9,-5,5,9])lin([x,-7,x,0],2.6);box(-13,-19,26,13,6,'#fff');ell(-4,-14,4,3,'#6b4a3a',0);ell(6,-11,3,2.4,'#6b4a3a',0);box(10,-25,11,10,4,'#fff');box(17,-20,5,5,2,'#ffb5a7',1.2);cir(15,-22,1,OL,0);cir(11,-13,2.2,'#ffd23f',1.2)},
  katze(){lin([-8,-4,-13,-14],3);box(-9,-10,15,10,5,'#f0a04b');cir(6,-13,5.6,'#f0a04b');poly([1.5,-16,2,-22,6,-18],'#f0a04b',1.3);poly([6.5,-18,11,-22,10.5,-15],'#f0a04b',1.3);cir(5,-13,.9,OL,0);cir(9,-13,.9,OL,0)}};
/* Aufgewertete Bauteile: Blumen, Lichterkette, Silber, Gold */
function drawProp(p,gr){
  const off=gr>=3?-5:0;ell(0,1,14,4,'#1a203026',0);
  if(gr>=3){ell(0,0,17,5.4,gr>3?'#d99a1c':'#8f9bb0');ell(0,-4,17,5.4,gr>3?'#ffcf4a':'#d5dce8')}
  g.save();g.translate(0,off);PD[p]();g.restore();
  if(gr===1||gr===2)for(const[x,c]of[[-13,'#ff7aa2'],[-8,'#fff'],[9,'#ffd166'],[14,'#ff7aa2']]){lin([x,2,x,-2],1.4,'#3e8e41');cir(x,-3,2.5,c,1)}
  if(gr===2){g.beginPath();g.moveTo(-17,-21);g.quadraticCurveTo(0,-9,17,-21);g.strokeStyle=OL;g.lineWidth=1.2;g.stroke();for(const[x,y,c]of[[-13,-17.6,'#ffe066'],[-5,-15.4,'#ff8fab'],[4,-15.2,'#8ce99a'],[12,-17.2,'#ffe066']])cir(x,y,2.1,c,1)}
  if(gr>3)for(const[x,y,s]of[[14,-30,4],[-14,-26,3]])poly([x,y-s,x+s*.3,y-s*.3,x+s,y,x+s*.3,y+s*.3,x,y+s,x-s*.3,y+s*.3,x-s,y,x-s*.3,y-s*.3],'#fff6c9',1);
}

/* ---------- Gebäude und Anlagen, s = Ausbaustufe 1 bis 6 ---------- */
const tent=(c,w,h)=>{shadow(w*.62);poly([-w/2,0,0,-h,w/2,0],c);poly([-w*.16,0,0,-h,w*.2,0],shade(c,.55));poly([-w*.16,0,0,-h,-w*.24,0],shade(c,1.18));lin([0,-h,0,-h-5],1.8);lin([-w/2,0,-w/2-6,3],1.4);lin([w/2,0,w/2+6,3],1.4)};
const camper=(c,s)=>{ell(0,1,34,5,'#1a203026',0);g.beginPath();g.moveTo(-31,-6);g.lineTo(-31,-29);g.quadraticCurveTo(-31,-34,-26,-34);g.lineTo(18,-34);g.quadraticCurveTo(26,-33,29,-22);g.lineTo(33,-15);g.lineTo(33,-6);g.closePath();fs(c);box(-31,-15,63,4,0,s,0);lin([-31,-6,33,-6],1.7);box(-25,-28,13,9,2,'#a9def9');box(-7,-28,10,20,2,shade(c,.92));poly([14,-28,20,-28,26,-17,14,-17],'#a9def9');for(const x of[-18,20]){cir(x,-5,6,'#3a3d4a');cir(x,-5,2.4,'#cfd6e4',1)}};
const BD={
  tents(s,o){const P=[[0,0,1.15],[-40,-10,.95],[40,-10,.95],[-22,-24,.8],[22,-24,.8],[0,-36,.8]];for(let i=Math.min(6,s)-1;i>=0;i--){const p=P[i];at(p[0],p[1],p[2],()=>tent(o.c[i%3],42+s,32+s*1.5))}},
  campers(s,o){const n=Math.min(5,1+Math.floor(s*.8)),P=[[0,0,1],[-32,-18,.86],[36,-18,.86],[-8,-36,.76],[46,-38,.7]];for(let i=n-1;i>=0;i--)at(P[i][0],P[i][1],P[i][2],()=>camper(o.c[i%3],i%2?'#e07a5f':o.s));if(s>3)at(0,0,1,()=>poly([-30,-33,-6,-33,-4,-24,-34,-24],'#ffd166'))},
  hut(s,o){
    const w=50+s*6+(o.big?12:0),fl=s>=4?2:1,h=30+s,H=h*fl*(fl>1?.86:1);ell(0,2,w*.62,8,'#1a203026',0);
    if(s>=3)box(w*.2,-H-26,8,18,1,'#a5673f');
    box(-w/2,-H,w,H,2,o.wall);if(fl>1)lin([-w/2,-H/2,w/2,-H/2],1.7);
    poly([-w/2-7,-H+2,-w/2+8,-H-17-s,w/2-8,-H-17-s,w/2+7,-H+2],o.roof);lin([-w/2+1,-H-7,w/2-1,-H-7],1.2,shade(o.roof,.75));
    if(fl>1)for(const x of[-w*.3,0,w*.3]){box(x-6,-H+6,12,H*.5-14,2,'#a9def9');lin([x,-H+6,x,-H/2-8],1.2)}
    box(w*.16,-20,13,20,1.5,shade(o.roof,.8));cir(w*.16+10,-10,1,'#ffe066',0);
    box(-w*.4,-22,w*.46,11,1.5,'#fff3c4');box(-w*.43,-12,w*.52,3.4,1,'#c98544');
    if(s>=2){const n=6,x0=-w*.45,ww=w*.58;for(let i=0;i<n;i++){const x=x0+ww/n*i;g.beginPath();g.moveTo(x+1,-31);g.lineTo(x+ww/n+1,-31);g.lineTo(x+ww/n,-23);g.quadraticCurveTo(x+ww/n/2,-18,x,-23);g.closePath();fs(i%2?'#fff':o.aw,1.2)}}
    if(s>=5)for(let i=0;i<8;i++){const x=-w/2+w/8*i;poly([x,-H+2,x+w/8,-H+2,x+w/16,-H+10],['#ffd166','#ef476f','#06d6a0','#4cc9f0'][i%4],1)}
    const sy=-H-24-s;lin([-6,sy+12,-6,sy+5],2);lin([6,sy+12,6,sy+5],2);cir(0,sy-2,11,'#fffaf0');at(0,sy-2,1,ICON[o.icon]);
    if(s>=6){for(const x of[-w/2,w/2])at(x,-H-12,.7,PD.fahne)}},
  bar(s,o){const w=54+s*7;ell(0,2,w*.6,8,'#1a203026',0);for(const x of[-w/2+4,w/2-4])rod([x,0,x,-36],3,'#a5673f');box(-w/2+8,-34,w-16,20,1,'#7a4b2b');for(let i=0;i<4+s;i++)box(-w/2+13+i*(w-28)/(3+s),-28,4,9,1.4,['#8ce99a','#ff8fab','#4cc9f0','#ffd166'][i%4],1.1);box(-w/2,-16,w,16,2,o.wall);box(-w/2-3,-19,w+6,4,1.5,'#e8b878');
    const n=9;poly([-w/2-10,-34,-w/4,-56-s*2,w/4,-56-s*2,w/2+10,-34],'#e6c068');for(let i=0;i<=n;i++)lin([-w/2-8+(w+16)/n*i,-34,-w/2-8+(w+16)/n*i+(i%2?2:-2),-28],3,'#c99a3f');cir(0,-60-s*2,10,'#fffaf0');at(0,-60-s*2,.9,ICON.glas);
    if(s>=3)for(const x of[-w/2-14,w/2+14])at(x,0,1,()=>{rod([0,0,0,-24],1.8,'#a5673f');at(0,-22,1,()=>{g.beginPath();g.moveTo(-4,0);g.quadraticCurveTo(-5,-8,0,-12);g.quadraticCurveTo(5,-8,4,0);g.closePath();fs('#ff9f1c')})});
    if(s>=5)at(w/2-2,0,1.1,()=>palm())},
  grill(s){const w=46+s*7;ell(0,2,w*.6,8,'#1a203026',0);if(s>=2){for(const x of[-w/2,w/2])rod([x,0,x,-40],2.6,'#9a6b43');}
    for(let i=0;i<Math.min(3,1+Math.floor(s/2));i++)at((i-(Math.min(3,1+Math.floor(s/2))-1)/2)*24,-2,1.05,PD.grill);
    if(s>=2){poly([-w/2-8,-38,0,-58-s,w/2+8,-38],'#c8553d');lin([-w/4-4,-48,w/4+4,-48],1.2,'#96402e')}
    if(s>=4)for(let i=0;i<9;i++)cir(-w/2+w/8*i,-34+Math.sin(i/8*3.14)*5,2.2,['#ffe066','#ff8fab','#8ce99a'][i%3],1);
    if(s>=5)for(const x of[-w/2-12,w/2+12])at(x,4,.9,PD.tisch);if(s>=6)at(0,-56-s,.8,PD.fahne)},
  boats(s,o){g.beginPath();g.ellipse(-22,-6,46,15,0,0,7);fs('#5cc3e0');ell(-22,-8,38,10,'#7fd6ec',0);box(-34,-8,40,7,1,'#d9a066');lin([-24,-8,-24,-1],1.2);lin([-12,-8,-12,-1],1.2);
    const C=['#ef476f','#ffd166','#06d6a0','#8b5cf6'];for(let i=0;i<Math.min(4,s);i++)at(-52+i*17,4-(i%2)*18,.62,()=>{g.beginPath();g.moveTo(-20,-9);g.quadraticCurveTo(0,-3,20,-9);g.quadraticCurveTo(14,2,0,2);g.quadraticCurveTo(-14,2,-20,-9);fs(C[i],2.2)});
    at(34,0,.82,()=>BD.hut(s,{...o,aw:'#ffd166'}))},
  play(s){ell(0,-3,54,15,'#eed9a0');
    at(-24,-2,1,()=>{lin([-14,0,-8,-32],3);lin([14,0,8,-32],3);rod([-12,-32,12,-32],2.4,'#ef476f');lin([-4,-32,-4,-10],1.2);lin([4,-32,4,-10],1.2);box(-7,-11,14,3.4,1,'#ffd166')});
    if(s>=2)at(22,-4,1,()=>{const t=24+s*3;for(const x of[-8,8])rod([x,0,x,-t-14],2.4,'#c98544');box(-10,-t,20,4,1,'#e3a765');poly([-13,-t-13,0,-t-27,13,-t-13],'#3f8efc');g.beginPath();g.moveTo(9,-t+2);g.quadraticCurveTo(16,-t*.4,31,-2);g.lineTo(36,-5);g.quadraticCurveTo(20,-t*.5,14,-t-2);g.closePath();fs('#ffb703');if(s>=5)at(0,-t-26,.55,PD.fahne)});
    if(s>=3)at(-2,6,1,()=>{cir(0,-3,8,'#06d6a0');box(-3,-15,6,12,3,'#06d6a0');cir(0,-17,5,'#06d6a0');cir(2,-18,1,OL,0)});
    if(s>=4)at(-48,2,1,()=>{for(let i=0;i<3;i++)box(-9+i*3,-8-i*7,18-i*6,7,1.5,['#ef476f','#ffd166','#4cc9f0'][i])});
    if(s>=6)at(50,4,1,()=>{ell(0,-2,13,5,'#8b5cf6');lin([0,-2,0,-14],2.6);cir(0,-15,2.6,'#ffd166')})},
  stage(s,o){const w=66+s*6,h=44+s*3;ell(0,3,w*.6,9,'#1a203026',0);
    if(o.stone)for(let i=0;i<Math.min(3,s);i++)box(-w/2-8-i*7,-10-(i+1)*9,w+16+i*14,12,2,['#e6d3b3','#d9c4a0','#ccb58e'][i]);
    if(s>=2||o.stone){box(-w/2+2,-h,w-4,h-8,2,'#2e2a4a');for(let i=0;i<6;i++){const x=-w/2+4+i*4;poly([x,-h,x+4,-h,x+3,-11,x,-11],i%2?o.c:shade(o.c,.8),1);const y=w/2-8-i*4;poly([y,-h,y+4,-h,y+4,-11,y+1,-11],i%2?o.c:shade(o.c,.8),1)}rod([-w/2,-6,-w/2,-h],3,o.stone?'#efe2c8':'#8d99ae');rod([w/2,-6,w/2,-h],3,o.stone?'#efe2c8':'#8d99ae');box(-w/2-5,-h-6,w+10,8,2,o.stone?'#f3e7cf':'#a9b4c6')}
    box(-w/2-4,-11,w+8,11,2,o.stone?'#d9c4a0':'#c98544');lin([-w/2,-5,w/2,-5],1.2,'#9a6b43');
    lin([0,-11,0,-26],1.8);cir(0,-28,2.6,'#5c5f6b');
    if(s>=3)for(const x of[-w/2+15,w/2-15])at(x,-11,1,()=>{box(-6,-17,12,17,1.5,'#3a3d4a');cir(0,-5.5,3.6,'#8d99ae',1);cir(0,-13,2,'#8d99ae',1)});
    if(s>=4)for(let i=0;i<5;i++)poly([-w/2+w/6*(i+1)-4,-h+2,-w/2+w/6*(i+1)+4,-h+2,-w/2+w/6*(i+1)+2,-h+9,-w/2+w/6*(i+1)-2,-h+9],['#ffe066','#ff8fab','#8ce99a','#4cc9f0','#ffb703'][i],1.2);
    if(s>=6)at(0,-h-6,1,()=>{poly([0,-20,4,-9,15,-9,6,-3,9,7,0,1,-9,7,-6,-3,-15,-9,-4,-9],'#ffcf4a')})},
  baskets(s){const P=[[-20,2],[20,2],[0,-16],[-44,-14],[44,-14],[-22,-32],[22,-32]];const C=['#4cc9f0','#ef476f','#ffd166','#06d6a0'];for(let i=Math.min(7,s+1)-1;i>=0;i--)at(P[i][0],P[i][1],i<2?1:.88,()=>{shadow(17);box(-14,-9,28,9,2,'#e3c08f');g.beginPath();g.moveTo(-14,-9);g.lineTo(-14,-24);g.quadraticCurveTo(-12,-34,0,-34);g.quadraticCurveTo(12,-34,14,-24);g.lineTo(14,-9);g.closePath();fs('#f3dfba');box(-10,-24,20,15,2,C[i%4]);for(const x of[-5,1])box(x,-24,4,15,0,'#fff',0);lin([-10,-16,10,-16],1.2)})},
  surf(s,o){at(-20,0,.86,()=>BD.hut(s,o));at(32,0,1,()=>{const n=2+Math.min(5,s),C=['#ffd166','#4cc9f0','#ef476f','#8ce99a','#b794f6','#ff9f1c','#fff'];rod([-20,-3,22,-3],2.4,'#9a6b43');for(let i=0;i<n;i++)at(-17+i*6.2,-2,1,()=>{ell(0,-17,3.8,18,C[i]);lin([0,-32,0,-3],1)})})},
  light(s){const h=50+s*11;ell(0,2,34,8,'#1a203026',0);if(s>=2)at(26,0,.6,()=>BD.hut(Math.min(3,s),{wall:'#fff',roof:'#d1383d',aw:'#4cc9f0',icon:'welle'}));poly([-15,0,-10,-h,10,-h,15,0],'#fff');const n=5;for(let i=0;i<n;i+=2){const a=i/n,b=(i+1)/n,W=t=>15-5*t;poly([-W(a),-h*a,-W(b),-h*b,W(b),-h*b,W(a),-h*a],'#e63946')}poly([-15,0,-10,-h,10,-h,15,0],null);box(-14,-h-4,28,5,1.5,'#4a4e5c');box(-8,-h-18,16,14,1.5,'#ffe066');lin([0,-h-18,0,-h-4],1.4);g.beginPath();g.arc(0,-h-18,10,Math.PI,0);g.closePath();fs('#d1383d');box(-4,-12,8,12,3,'#3a6ea5')},
  volley(s){if(s>=2)for(let k=Math.min(3,s-1)-1;k>=0;k--)box(-46+k*3,-30-k*8-6,92-k*6,9,1.5,['#4cc9f0','#8ecae6','#bde0fe'][k]);poly([-58,4,58,4,46,-24,-46,-24],'#f6dc9a');lin([-52,-10,52,-10],1.4,'#fff');
    poly([-40,-24,40,-24,40,-34,-40,-34],'#ffffffaa');for(let x=-32;x<40;x+=8)lin([x,-24,x,-34],1,'#8d99ae');rod([-40,-4,-40,-37],2.2,'#ef476f');rod([40,-4,40,-37],2.2,'#ef476f');cir(-16,-6,5,'#ffd166');lin([-20,-8,-12,-4],1);
    if(s>=5)at(0,-52,1,()=>{box(-18,-18,36,16,2,'#2e2a4a');g.fillStyle='#ffe066';g.font='700 11px system-ui';g.textAlign='center';g.fillText('21:19',0,-6)});if(s>=6)for(const x of[-52,52])at(x,-20,.9,PD.fahne)},
  barrel(s){const n=Math.min(3,1+Math.floor(s/2));for(let i=n-1;i>=0;i--)at([0,-40,40][i],i?-14:0,(i?.82:1)*(1+s*.025),()=>{ell(0,2,30,6,'#1a203026',0);box(-24,-4,8,5,1,'#5c4033');box(16,-4,8,5,1,'#5c4033');box(14,-52,6,14,1,'#5c5f6b');box(-28,-42,56,38,17,'#c98544');for(const x of[-18,18])lin([x,-41,x,-5],2.4,'#5c5f6b');for(const y of[-32,-23,-14])lin([-26,y,26,y],1,'#9a6b43');box(-8,-31,16,27,7,'#8a5a3b');box(-4,-26,8,8,2,'#ffe28a');cir(5,-14,1.2,'#ffe066',0)});if(s>=4)at(-6,8,1,()=>{ell(0,-3,15,6,'#8a5a3b');ell(0,-5,12,4,'#7fd6ec')})},
  climb(s){const h=46+s*8,w=54+s*3;ell(0,2,w*.6,8,'#1a203026',0);poly([-w/2,0,-w/2+5,-h*.6,-w*.18,-h*.82,-w*.05,-h,w*.22,-h*.92,w/2-6,-h*.55,w/2,0],'#9aa3b5');poly([-w*.05,-h,w*.22,-h*.92,w/2-6,-h*.55,w/2,0,w*.14,0,w*.04,-h*.5],'#7f899d');const C=['#ef476f','#ffd166','#06d6a0','#4cc9f0','#ff9f1c'];for(let i=0;i<6+s*3;i++){const y=-6-(i*7.7)%(h*.78),x=(((i*37)%100)/100-.5)*w*.66*(1+y/h*.5);cir(x,y,2.4,C[i%5],1)}lin([w*.04,-h+3,w*.1,-4],1.2,'#fff');if(s>=3)at(-w*.05,-h+2,.8,PD.fahne);if(s>=4)box(-w/2,-3,w,6,3,'#4cc9f0')},
  rodel(s){const h=42+s*7;ell(0,2,48,9,'#1a203026',0);poly([-52,0,-30,-h*.7,-12,-h,10,-h*.86,34,-h*.4,54,0],'#6dbf73');poly([-12,-h,10,-h*.86,4,-h*.72,-8,-h*.8,-20,-h*.84],'#a7e0a5',0);
    const t=[-8,-h+2,18,-h*.72,-20,-h*.5,26,-h*.28,-28,-6];const c=()=>{g.beginPath();g.moveTo(t[0],t[1]);for(let i=2;i<t.length;i+=2)g.quadraticCurveTo(t[i],t[i+1]-6,t[i],t[i+1])};c();g.lineJoin='round';g.strokeStyle=OL;g.lineWidth=9;g.stroke();c();g.strokeStyle='#ff9f1c';g.lineWidth=5.6;g.stroke();
    at(-10,-h,.7,()=>BD.hut(Math.min(3,s),{wall:'#ffe3b0',roof:'#d1495b',aw:'#ffd166',icon:'berg'}));for(let i=0;i<Math.min(4,s-1);i++)at([40,-42,48,-30][i],[2,3,-10,-12][i],.8,PD.baum)},
  tubs(s){const P=[[0,2],[-36,-10],[36,-10],[0,-28]];if(s>=3)box(-58,-34,116,40,4,'#d9a066');for(let i=Math.min(4,1+Math.floor(s/1.5))-1;i>=0;i--)at(P[i][0],P[i][1],i?.86:1.05,()=>{box(-19,-15,38,15,5,'#a5673f');for(let x=-13;x<19;x+=6.5)lin([x,-14,x,-1],1.1,'#7a4b2b');ell(0,-15,19,7,'#c98544');ell(0,-15,15,5,'#7fe0ec')});if(s>=5)for(const x of[-56,56])at(x,0,1,PD.lampe)},
  cable(s){const h=56+s*5;ell(0,2,40,8,'#1a203026',0);at(20,0,.84,()=>BD.hut(Math.min(5,s),{wall:'#e9ecef',roof:'#3a6ea5',aw:'#ffd166',icon:'berg'}));rod([-34,0,-28,-h],3,'#8d99ae');rod([-22,0,-28,-h],3,'#8d99ae');rod([-40,-h,-16,-h],3,'#5c677d');lin([-31,-h*.5,-25,-h*.5],1.6)},
  pool(s){const w=70+s*6,h=26+s*2;box(-w/2-7,-h-5,w+14,h+12,9,'#f1e3c6');box(-w/2,-h,w,h,12,'#4cc9f0');box(-w/2+4,-h+4,w-8,h*.45,8,'#90e0ef',0);lin([-w*.2,-h*.35,-w*.05,-h*.35],1.6,'#fff');lin([w*.1,-h*.6,w*.25,-h*.6],1.6,'#fff');
    if(s>=2)at(-w*.22,-h*.35,.8,PD.ring);if(s>=3)at(w/2-6,-h+4,1,()=>{rod([-3,0,-3,-30],2.4,'#e9edf2');rod([5,0,5,-30],2.4,'#e9edf2');g.beginPath();g.moveTo(-5,-30);g.quadraticCurveTo(-20,-26,-26,2);g.lineTo(-18,4);g.quadraticCurveTo(-13,-18,5,-22);g.lineTo(5,-30);g.closePath();fs('#ff6b8b')});
    if(s>=4)for(const x of[-w/2-10,w/2+12])at(x,-h+2,.9,palm);if(s>=6)at(0,-h-2,.62,()=>BD.bar(2,{wall:'#ffd6a5',icon:'glas'}))},
  oven(s){ell(0,2,44,8,'#1a203026',0);const k=1+s*.05;at(-14,0,k,()=>{box(-24,-18,48,18,2,'#d9b08c');for(const[x,y]of[[-12,-9],[2,-13],[12,-7]])lin([x-4,y,x+4,y],1.2,'#a5673f');g.beginPath();g.arc(0,-18,22,Math.PI,0);g.closePath();fs('#e8c9a4');box(4,-52,8,16,1,'#a5673f');g.beginPath();g.arc(0,-18,12,Math.PI,0);g.closePath();fs('#3a2a2a');g.beginPath();g.moveTo(-8,-18);g.quadraticCurveTo(-4,-30,0,-22);g.quadraticCurveTo(5,-30,8,-18);g.closePath();fs('#ff8c2e',1)});
    at(34,0,1,()=>{box(-16,-16,32,16,2,'#c8553d');box(-18,-19,36,4,1,'#f3e7cf');for(let i=0;i<Math.min(3,s);i++){ell(-10+i*10,-21,4.6,2,'#ffd166',1.1);cir(-10+i*10,-21.4,1,'#e63946',0)}if(s>=2){rod([-16,-16,-16,-40],2,'#9a6b43');rod([16,-16,16,-40],2,'#9a6b43');for(let i=0;i<5;i++)poly([-20+i*8,-40,-12+i*8,-40,-14+i*8,-31,-18+i*8,-31],i%2?'#fff':'#2a9d5c',1.2)}});if(s>=4)at(-56,0,.9,PD.baum);if(s>=5)for(const x of[-34,60])at(x,6,.9,PD.tisch)},
  domes(s){const P=[[0,2,1.1],[-42,-8,.9],[42,-8,.9],[-20,-30,.76],[22,-30,.76]];for(let i=Math.min(5,s)-1;i>=0;i--)at(P[i][0],P[i][1],P[i][2],()=>{ell(0,1,27,6,'#1a203026',0);box(-26,-5,52,6,2,'#c98544');g.beginPath();g.arc(0,-5,23,Math.PI,0);g.closePath();fs(['#fdf6ec','#e4f1ee','#fbe7e2'][i%3]);lin([-23,-5,-11,-22,0,-5,11,-22,23,-5],1.1,'#9aa3b5');lin([-11,-22,11,-22],1.1,'#9aa3b5');box(-7,-20,14,15,6,'#8fd3f4')})}};
function palm(){rod([0,0,3,-20,1,-38],3.4,'#b97a45');for(const a of[-2.7,-2,-1.1,-.4,.3,3.4]){const x=1+Math.cos(a)*17,y=-38+Math.sin(a)*10+5;g.beginPath();g.moveTo(1,-38);g.quadraticCurveTo(1+Math.cos(a)*10,-46+Math.sin(a)*7,x,y);g.quadraticCurveTo(1+Math.cos(a)*7,-38+Math.sin(a)*5,1,-38);fs('#3fae70',1.3)}}
/* Bauplatz für ein noch nicht gekauftes Angebot */
function drawPlot(next){g.setLineDash([6,5]);ell(0,-6,48,17,next?'#ffffff2e':'#ffffff14',0);g.beginPath();g.ellipse(0,-6,48,17,0,0,7);g.strokeStyle=next?'#fffc':'#fff6';g.lineWidth=1.8;g.stroke();g.setLineDash([]);if(next){rod([-15,0,-15,-20],2.4,'#9a6b43');rod([15,0,15,-20],2.4,'#9a6b43');box(-32,-42,64,24,4,'#e8b878');at(28,2,.8,()=>{poly([-7,0,7,0,1.5,-17,-1.5,-17],'#ff7a2f');lin([-4,-8,4,-8],2.6,'#fff')})}}

/* ---------- Menschen, Hund, Fahrzeuge ---------- */
const SK=['#f6d3b5','#eec09a','#d9a273','#b57a4e','#8a5636','#fadcc4'],HA=['#2b1d14','#5a3a22','#c98a3d','#e8c872','#8d8d8d','#a8432a','#1b1b22'],SH=['#ef476f','#ffd166','#06d6a0','#4cc9f0','#8b5cf6','#ff8c42','#ffffff','#3a86ff'],PA=['#3a4a6b','#6b4a3a','#2f6f5e','#8a4f7d','#c9b48a'];
const pick=a=>a[Math.random()*a.length|0];
/* p: {sk,ha,sh,pa,kid,bag,hat}, ph = Schrittphase, walk 0/1 */
function person(p,ph,walk,umb){
  const s=walk?Math.sin(ph)*4:0,b=walk?Math.abs(Math.cos(ph))*1.2:0;
  ell(0,0,6.5,2,'#1a203033',0);
  lin([-1.8,-8,-1.8-s,-.6],4,OL);lin([1.8,-8,1.8+s,-.6],4,OL);lin([-1.8,-8,-1.8-s,-1],2.2,p.pa);lin([1.8,-8,1.8+s,-1],2.2,p.pa);
  g.translate(0,-b);
  if(p.bag)box(-7.6,-17,5,8,2,p.bag,1.3);
  box(-4.6,-17,9.2,10,3.4,p.sh,1.5);
  lin([0,-14.5,s*.9+1,-8.6],3.8,OL);lin([0,-14.5,s*.9+1,-8.9],1.9,p.sk);
  cir(0,-21,4.9,p.sk,1.5);
  g.beginPath();g.arc(0,-21.6,5,Math.PI*.95,Math.PI*1.9);g.quadraticCurveTo(0,-23,-4.6,-20);g.closePath();fs(p.ha,1.2);
  cir(2.4,-20.6,.8,OL,0);
  if(p.hat){ell(0,-24.4,7,1.8,p.hat,1.2);box(-3.8,-29,7.6,4.6,2,p.hat,1.2)}
  if(umb){lin([4,-13,4,-33],1.4);g.beginPath();g.moveTo(-9,-30);g.quadraticCurveTo(4,-45,17,-30);g.closePath();fs(p.um,1.5)}
}
function dog(ph,walk,c){const s=walk?Math.sin(ph*1.5)*2.4:0;ell(0,0,8,2,'#1a203033',0);for(const[x,k]of[[-5,1],[-3,-1],[4,1],[6,-1]])lin([x,-4,x+s*k,0],2);box(-7,-9,14,6,3,c,1.4);cir(8,-10,3.8,c,1.4);poly([5.6,-12,6,-16,8.4,-13],shade(c,.7),1.1);cir(11.4,-9.6,1,OL,0);lin([-7,-8,-11,-12+Math.sin(ph*2)*1.5],2.4)}
function vehicle(v){if(v.k==='bus'){ell(0,2,52,6,'#1a203030',0);box(-50,-42,100,37,7,'#ffb703');box(-50,-18,100,5,0,'#fff',0);for(let i=0;i<5;i++)box(-45+i*17,-36,13,13,2,'#a9def9',1.4);box(40,-37,8,17,2,'#a9def9',1.4);for(const x of[-30,30]){cir(x,-4,7.5,'#3a3d4a');cir(x,-4,3,'#cfd6e4',1)}}
  else if(v.k==='auto'){ell(0,2,58,6,'#1a203030',0);at(-34,0,.8,()=>{box(-24,-34,48,29,8,'#fff');box(-14,-28,14,10,2,'#a9def9');box(-24,-14,48,4,0,v.c,0);cir(0,-4,6,'#3a3d4a');lin([24,-7,38,-7],3)});at(26,0,1,()=>{g.beginPath();g.moveTo(-22,-5);g.lineTo(-22,-14);g.lineTo(-14,-16);g.lineTo(-8,-25);g.lineTo(8,-25);g.lineTo(15,-15);g.lineTo(23,-13);g.lineTo(23,-5);g.closePath();fs(v.c);poly([-10,-16,-6,-22,0,-22,0,-16],'#a9def9',1.2);poly([3,-16,3,-22,7,-22,11,-16],'#a9def9',1.2);for(const x of[-13,14]){cir(x,-4,5.6,'#3a3d4a');cir(x,-4,2,'#cfd6e4',1)}})}
  else camper('#ffffff',v.c)}
/* Porträts fürs Team, Mittelpunkt 0/0, Radius 22 */
function face(l){
  g.lineJoin=g.lineCap='round';
  if(l.h==='long')box(-14,-13,28,29,11,l.hair);if(l.h==='tail'){ell(-15,2,5,11,l.hair)}if(l.h==='afro')cir(0,-7,17,l.hair);
  g.beginPath();g.moveTo(-18,24);g.quadraticCurveTo(-16,11,0,11);g.quadraticCurveTo(16,11,18,24);g.closePath();fs(l.sh);box(-4,6,8,8,3,l.sk);
  if(l.h==='fox'){poly([-13,-9,-14,-24,-3,-14],l.sk);poly([13,-9,14,-24,3,-14],l.sk);poly([-11,-13,-12,-20,-6,-15],'#fff',0);poly([11,-13,12,-20,6,-15],'#fff',0)}
  cir(0,-1,12.5,l.sk);
  if(l.h==='fox'){g.beginPath();g.moveTo(-12,1);g.quadraticCurveTo(0,0,0,-3);g.quadraticCurveTo(0,0,12,1);g.quadraticCurveTo(6,12,0,12);g.quadraticCurveTo(-6,12,-12,1);fs('#fff',1.2);cir(0,4,2.2,OL,0)}
  const hair=()=>{g.beginPath();g.arc(0,-2,13,Math.PI,0);g.quadraticCurveTo(6,-9,-3,-8);g.quadraticCurveTo(-10,-7,-13,-2);g.closePath();fs(l.hair)};
  if(!['fox','afro'].includes(l.h))hair();if(l.h==='afro'){g.beginPath();g.arc(0,-3,12.5,Math.PI*1.02,-.06);g.quadraticCurveTo(0,-9,-12,-3);fs(l.hair,0)}
  if(l.h==='bob'){box(-15,-6,6,16,3,l.hair);box(9,-6,6,16,3,l.hair)}
  if(l.h==='bun')cir(0,-18,6,l.hair);
  if(l.h==='cap'){g.beginPath();g.arc(0,-4,13.4,Math.PI,0);g.closePath();fs(l.hc);box(0,-6,20,4,2,shade(l.hc,.8))}
  if(l.h==='straw'){box(-9,-19,18,10,4,'#f1d18a');ell(0,-9,20,4.4,'#f1d18a');lin([-9,-11.6,9,-11.6],2.6,'#d1383d')}
  if(l.h==='sailor'){box(-12,-18,24,9,4,'#fff');box(-13,-11,26,5,2,'#21416b')}
  if(l.h==='top'){box(-9,-28,18,17,2,'#2d2d3a');box(-9,-16,18,4,0,'#d1383d',1);ell(0,-10.5,16,3.4,'#2d2d3a')}
  if(l.h==='goggles'){lin([-13,-7,13,-7],3,'#5c4033');cir(-5.5,-8,5,'#8fe3f0');cir(5.5,-8,5,'#8fe3f0')}
  if(l.h==='fox'){box(-10,-23,20,5,2,'#24513b');box(-7,-31,14,9,2,'#24513b')}
  cir(-4.5,0,1.5,OL,0);cir(4.5,0,1.5,OL,0);
  if(l.b&&l.h!=='fox'){g.beginPath();g.moveTo(-11,3);g.quadraticCurveTo(0,1,11,3);g.quadraticCurveTo(8,14,0,14);g.quadraticCurveTo(-8,14,-11,3);fs(l.hair)}
  g.beginPath();g.arc(0,l.h==='fox'?5:4,3.6,.3,2.84);g.strokeStyle=OL;g.lineWidth=1.6;g.stroke();
}
