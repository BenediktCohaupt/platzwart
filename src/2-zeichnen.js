/* ==================== 2. Bilder (erzeugt mit PixelLab) und kleine Zeichenhelfer ==================== */
const OL='#2b2333',calm=matchMedia('(prefers-reduced-motion:reduce)');
let g=null; // aktueller 2D-Kontext
const fs=(f,w)=>{if(f){g.fillStyle=f;g.fill()}if(w!==0){g.strokeStyle=OL;g.lineWidth=w||1.7;g.stroke()}};
const box=(x,y,w,h,r,f,lw)=>{g.beginPath();g.roundRect(x,y,w,h,r);fs(f,lw)};
const cir=(x,y,r,f,w)=>{g.beginPath();g.arc(x,y,r,0,7);fs(f,w)};
const ell=(x,y,a,b,f,w)=>{g.beginPath();g.ellipse(x,y,a,b,0,0,7);fs(f,w)};
const poly=(p,f,w)=>{g.beginPath();for(let i=0;i<p.length;i+=2)i?g.lineTo(p[i],p[i+1]):g.moveTo(p[0],p[1]);g.closePath();fs(f,w)};
const lin=(p,w,c)=>{g.beginPath();for(let i=0;i<p.length;i+=2)i?g.lineTo(p[i],p[i+1]):g.moveTo(p[0],p[1]);g.strokeStyle=c||OL;g.lineWidth=w||1.7;g.stroke()};
const shade=(hex,k)=>{const n=parseInt(hex.slice(1),16),f=v=>Math.max(0,Math.min(255,Math.round(v*k)));return'rgb('+f(n>>16)+','+f(n>>8&255)+','+f(n&255)+')'};
const pick=a=>a[Math.random()*a.length|0];
/* Bilder erst laden, wenn sie gebraucht werden. BV hochzählen, wenn sich Bilder ändern */
const BV=3,IMG=new Map();let imgNew=0;
function im(n){let i=IMG.get(n);if(!i){i=new Image();i.decoding='async';i.onload=()=>{i.ok=1;imgNew=1};i.onerror=()=>{i.bad=1;setTimeout(()=>{if(!i.ok){i.bad=0;i.src='img/'+n+'.webp?v='+BV+'r'}},4000)};i.src='img/'+n+'.webp?v='+BV;IMG.set(n,i)}return i.ok?i:null}
/* Aussehen eines Angebots: drei Bilder für sechs Ausbaustufen */
const lookOf=lv=>Math.min(2,Math.floor(Math.max(0,stageOf(lv)-1)/2));
const bName=(a,i,lv)=>'b'+a+i+lookOf(lv);
/* Höhe der Bauteile auf dem Platz */
const PHT={schirm:42,lampe:32,fahne:31,brett:38,baum:38,schild:32,zwerg:29,feuer:30,ski:30,kuh:31,anker:29,katze:24,ring:23,korb:25,kiste:27,fass:26,grill:30,blume:25,busch:25,bank:24,stuhl:28,rad:25,tisch:26,boot:21,schneemann:32,schlitten:22,holz:22};
const BW=[104,118,132],BWX={b100:60,b200:96,b150:84}; // Breite der Gebäude je Aussehen
