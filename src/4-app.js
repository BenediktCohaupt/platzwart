/* ==================== 4. Oberfläche und Spielablauf ==================== */
const $=s=>document.querySelector(s);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const LS={get(k){try{return JSON.parse(localStorage.getItem('pw.'+k))}catch(e){return null}},set(k,v){try{localStorage.setItem('pw.'+k,JSON.stringify(v));return true}catch(e){return false}}};
const UN=['','Tsd.','Mio.','Mrd.','Bio.','Brd.','Trio.','Trd.','Quad.','Qrd.','Quint.','Qnd.','Sext.','Sxd.','Sept.','Spd.','Okt.','Okd.'];
const nf0=new Intl.NumberFormat('de-DE',{maximumFractionDigits:0}),nf1=new Intl.NumberFormat('de-DE',{minimumFractionDigits:1,maximumFractionDigits:1}),nf2=new Intl.NumberFormat('de-DE',{minimumFractionDigits:2,maximumFractionDigits:2});
/* Guthaben wird abgerundet, Preise (up) aufgerundet: Was bezahlbar aussieht, ist es auch */
function fmt(v,up){const R=(x,d)=>(up?Math.ceil(x*d-1e-6):Math.floor(x*d+1e-6))/d;if(v<1000&&!(up&&v>999))return v<10&&v%1>.05?nf1.format(R(v,10)):nf0.format(R(v,1));let u=Math.floor(Math.log10(v)/3);let m=v/Math.pow(1000,u);if(m>=999.5||v<1000){m/=1000;u++}if(u>=UN.length)return v.toExponential(2).replace('.',',').replace('e+',' E');return(m<10?nf2:m<100?nf1:nf0).format(R(m,m<10?100:m<100?10:1))+' '+UN[u]}
const eur=v=>fmt(v)+' €',eurP=v=>fmt(v,1)+' €';
const dur=s=>s<60?Math.max(1,Math.ceil(s))+' s':s<3600?Math.ceil(s/60)+' min':(s=Math.round(s/60),Math.floor(s/60)+' h'+(s%60?' '+s%60+' min':''));
const pct=v=>'+'+nf0.format(Math.round(v*100))+' %';
const X='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" aria-hidden="true"><path d="M5 5l14 14M19 5 5 19"/></svg>';
const CHK='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"><path d="m5 12.500 4.500 4.500L19 7.500"/></svg>';
const haptic=ms=>{try{navigator.vibrate&&navigator.vibrate(ms||10)}catch(e){}};
let tt;function toast(m){shopH();const t=$('#toast');t.textContent=m;t.classList.add('on');clearTimeout(tt);tt=setTimeout(()=>t.classList.remove('on'),3200)}
function toastAct(m,label,fn){toast(m);const t=$('#toast'),b=document.createElement('button');b.className='ta';b.textContent=label;b.onclick=()=>{t.classList.remove('on');fn()};t.appendChild(b);clearTimeout(tt);tt=setTimeout(()=>t.classList.remove('on'),7000)}
function holdBtn(el,label,action){let t=null;const cancel=()=>{clearTimeout(t);t=null;el.classList.remove('ing')};
  el.addEventListener('pointerdown',e=>{e.preventDefault();el.classList.add('ing');t=setTimeout(()=>{t=null;el.classList.remove('ing');haptic(20);action()},1000)});
  for(const ev of['pointerup','pointerleave','pointercancel'])el.addEventListener(ev,()=>{if(t){cancel();/* sichtbarer zweiter Weg, auch für VoiceOver */toastAct(label,'Jetzt ausführen',action)}});
  let kt=null;el.addEventListener('keydown',e=>{if((e.key==='Enter'||e.key===' ')&&!e.repeat){e.preventDefault();el.classList.add('ing');kt=setTimeout(()=>{el.classList.remove('ing');action()},1000)}});el.addEventListener('keyup',()=>{clearTimeout(kt);el.classList.remove('ing')});
  el.addEventListener('contextmenu',e=>e.preventDefault())}

/* ---------- Speichern ---------- */
let saveOk=true;const save=()=>{S.last=Date.now();saveOk=LS.set('state',S)};
/* ---------- Kaufen ---------- */
const firstLocked=a=>S.ar[a].lv.findIndex(l=>!l);
const canBuy=(a,i)=>S.ar[a].lv[i]>0||i===firstLocked(a);
function buy(i,n,quiet){
  const a=S.area,A=S.ar[a],l=A.lv[i];n=Math.min(n,MAXLV-l);if(n<1||!canBuy(a,i))return false;const c=costN(a,i,n);
  if(S.cash<c){if(!quiet){const r=allLive();toast('Noch '+eurP(c-S.cash)+(r>0?', etwa '+dur((c-S.cash)/r):''))}return false}
  S.cash-=c;A.lv[i]=l+n;S.buys+=n;S.adn+=n;let fp=0;for(let k=l+1;k<=l+n;k++)if(k%STEP===0)fp++;S.fp+=fp;
  while(S.adn>=25){S.adn-=25;S.ads++;float(POS[i][0],POS[i][1]-128,'+1 Bewerbung','#ffc24b')}
  if(fp)float(POS[i][0],POS[i][1]-84,'+'+fp+' Forschung','#9bd8ff');
  showBuy(i,l,l+n);haptic(fp?22:8);drawCard(i);ui();
  if(A.lv.every(x=>x>=MAXLV)){burst(cam+VW/2,150,80,CONF,220);toast(AREAS[a].name+' ist komplett ausgebaut')}
  return true}
/* Lohnendstes Angebot: kürzeste Zeit, bis es sich bezahlt macht. Ein neues Angebot, das in 8 s bezahlbar ist, geht vor */
function best(){const a=S.area,f=firstLocked(a);let b=null,t=null;if(f>0){const c=costN(a,f,1);if(S.cash>=c)return{b:{i:f,c,n:1},t:null};if((c-S.cash)/allLive()<8)return{b:null,t:{i:f,c}}}for(let i=0;i<8;i++){const l=S.ar[a].lv[i];if(l>=MAXLV||!canBuy(a,i))continue;const n=1,c=costN(a,i,n),up=Math.min(MAXLV,l+STEP-l%STEP),gain=l?(baseRate(a,i,up)-baseRate(a,i))/(up-l):baseRate(a,i,1)*2,w=c/gain;if(S.cash>=c&&(!b||w<b.w))b={i,c,w,n};if(!t||c<t.c)t={i,c}}return{b,t}}
/* ---------- Karten ---------- */
function thumb(c,fn,w,h){const d=Math.min(3,devicePixelRatio||1);c.width=w*d;c.height=h*d;const o=g;g=c.getContext('2d');g.lineJoin=g.lineCap='round';g.scale(d,d);fn();g=o}
function thumbB(c,a,i,lv,w,h){const s=Math.min(6,Math.max(1,stageOf(lv))),st=AREAS[a].st[i],hh=st.k==='light'?125:st.k==='climb'||st.k==='rodel'||st.k==='cable'?105:92;thumb(c,()=>{const k=Math.min(h/(hh-34+s*10),w/(62+s*12+(['pool','play','volley','tubs','boats','baskets','surf','cable','domes','oven'].includes(st.k)?44:0)));g.translate(w/2,h-7*k);g.scale(k,k);if(!lv)g.globalAlpha=.55;BD[st.k](s,st.o)},w,h)}
function thumbF(c,m,sz){thumb(c,()=>{g.beginPath();g.arc(sz/2,sz/2,sz/2,0,7);g.fillStyle=RAR[m.r].c;g.fill();g.beginPath();g.arc(sz/2,sz/2,sz/2-2.5,0,7);g.fillStyle='#2e3a4d';g.fill();g.clip();g.translate(sz/2,sz*.56);g.scale(sz/56,sz/56);face(m.l)},sz,sz)}
const TAG={w:'mag Sonne',i:'mag Regen',n:'mag den Abend',d:'läuft immer gleich'};
function buildShop(){
  const a=S.area,el=$('#shop');el.innerHTML=AREAS[a].st.map((s,i)=>`<div class="card" data-i="${i}"><button class="inf"><span class="hd"><canvas aria-hidden="true"></canvas><span><span class="nm"></span><span class="lv"></span></span></span><span class="nw"></span></button><div class="sb"><i></i></div><button class="buy"></button></div>`).join('')+'<div class="card" id="cNext"></div>';
  el.scrollTo(0,0);for(let i=0;i<8;i++)drawCard(i);drawNext();
  const n=firstLocked(a);if(n>1){const c=el.children[Math.max(0,n-1)];el.scrollLeft=c.offsetLeft-12}
}
function drawCard(i){
  const a=S.area,c=$('#shop').children[i],l=S.ar[a].lv[i],st=AREAS[a].st[i],open=canBuy(a,i);if(!c)return;const s=stageOf(l);
  if(c.dataset.s!==String(s)){c.dataset.s=s;thumbB(c.querySelector('canvas'),a,i,l,44,38)}
  c.querySelector('.nm').textContent=st.n;c.querySelector('.lv').textContent=l?'Stufe '+l+' von '+MAXLV:'Neues Angebot';
  c.classList.toggle('lock',!open);c.classList.toggle('full',l>=MAXLV);c.querySelector('.inf').setAttribute('aria-label',st.n+', Einzelheiten');
  c.querySelector('.sb i').style.transform='scaleX('+(l>=MAXLV?1:l%STEP/STEP)+')';
  c.dataset.k='';priceCard(i);
  if(l===1||l===0&&open){for(let k=i+1;k<8;k++){const o=$('#shop').children[k];if(o&&k===firstLocked(a)&&o.classList.contains('lock'))drawCard(k)}}
}
function priceCard(i){
  const a=S.area,c=$('#shop').children[i],l=S.ar[a].lv[i],b=c.querySelector('.buy'),nw=c.querySelector('.nw');
  let bt,ok=false,tx;
  if(!canBuy(a,i)){bt='Gesperrt';tx='Eröffne zuerst: '+AREAS[a].st[i-1].n}
  else if(l>=MAXLV){bt='Voll ausgebaut';tx='<em>'+eur(liveRate(a,i))+'/s</em>'}
  else{const n=amtFor(a,i),k=costN(a,i,n);ok=S.cash>=k;bt=(n>1?n+'× ':'')+eurP(k);const gain=(baseRate(a,i,l+n)-baseRate(a,i))*envMult(a,i)*boostF()*(einOn(a,i)?3:1),w=whatsNew(a,i,l+n);tx=(l?'Neu: ':'')+esc(l?w.t:'Bringt Gäste auf den Platz')+' <em>+'+eur(gain)+'/s</em>'}
  const key=bt+ok+tx;if(c.dataset.k===key)return;c.dataset.k=key;b.textContent=bt;b.classList.toggle('ok',ok);nw.innerHTML=tx;b.setAttribute('aria-label',AREAS[a].st[i].n+' ausbauen, '+bt);
}
function nextArea(){return S.ar.findIndex(x=>!x.o)}
function drawNext(){const n=nextArea(),c=$('#cNext');if(!c)return;if(n<0){c.hidden=true;return}c.hidden=false;const A=AREAS[n];
  c.innerHTML=`<button class="inf" id="nxI"><span class="hd"><canvas></canvas><span><span class="nm">${A.name}</span><span class="lv">Neues Gebiet</span></span></span><span class="nw">${A.sub}</span></button><div class="sb"><i></i></div><button class="buy" id="nxB">${eurP(A.cost)}</button>`;thumbB(c.querySelector('canvas'),n,n===1?7:n===2?6:2,1,44,38);
  $('#nxI').onclick=()=>openAreas();$('#nxB').onclick=()=>openArea(n)}
function openArea(n){const A=AREAS[n];if(S.cash<A.cost){const r=allLive();toast('Noch '+eur(A.cost-S.cash)+(r>0?', etwa '+dur((A.cost-S.cash)/r):''));return}
  S.cash-=A.cost;S.ar[n].o=1;S.area=n;closeAll();goArea();setTimeout(()=>{burst(cam+VW/2,170,90,CONF,240);float(cam+VW/2,170,A.name+' eröffnet','#ffe066',1)},200);save()}
function goArea(){enterArea();buildShop();ui()}
$('#shop').addEventListener('click',e=>{const c=e.target.closest('.card');if(!c||c.id==='cNext')return;const i=+c.dataset.i;if(e.target.closest('.buy')){if(!canBuy(S.area,i))return toast('Eröffne zuerst: '+AREAS[S.area].st[i-1].n);const n=amtFor(S.area,i);if(!n)return toast('Hier ist schon alles ausgebaut');buy(i,n)}else{camT=POS[i][0]-VW/2;openStation(i)}});
document.querySelectorAll('[data-amt]').forEach(b=>b.onclick=()=>{S.amt=+b.dataset.amt;ui()});

/* ---------- Anzeige auffrischen ---------- */
const set=(s,t)=>{const e=$(s);if(e.textContent!==t)e.textContent=t};
function ui(){
  const a=S.area;set('#tArea',AREAS[a].name);set('#tCash',eur(S.cash));set('#tInc',eur(allLive()));const w=weather();set('#tEnvL',phase());set('#tEnv',WN[w]);
  const sg=starGain();set('#tStar',nf0.format(S.stars)+(sg?' (+'+nf0.format(sg)+')':''));
  const p=areaLv(a)/(8*MAXLV);$('#pbx i').style.transform='scaleX('+p+')';$('#pbx').setAttribute('aria-valuenow',Math.round(p*100));
  for(let i=0;i<8;i++)priceCard(i);const n=nextArea();if(n>0&&$('#nxB'))$('#nxB').classList.toggle('ok',S.cash>=AREAS[n].cost);if(n>0&&$('#cNext .sb i'))$('#cNext .sb i').style.transform='scaleX('+Math.min(1,S.cash/AREAS[n].cost)+')';
  document.querySelectorAll('[data-amt]').forEach(b=>{const on=+b.dataset.amt===S.amt;b.classList.toggle('on',on);b.setAttribute('aria-pressed',on)});
  const B=best(),sc=$('#sc');sc.classList.toggle('ok',!!B.b);if(!B.b)$('.rg circle').style.strokeDashoffset=157*(1-(B.t?Math.min(1,S.cash/B.t.c):0));
  const dt=$('#dTeam');dt.hidden=!S.ads;dt.textContent=S.ads>9?'9+':S.ads;const rn=TREE.filter(t=>S.res[t.k]<5&&S.fp>=RCOST[S.res[t.k]]).length,dr=$('#dRes');dr.hidden=!rn;dr.textContent=rn;
  $('#nL').classList.toggle('off',cam<8);$('#nR').classList.toggle('off',cam>WW-VW-8);
  const now=Date.now();S.bo=S.bo.filter(b=>b.until>now);const ch=S.bo.map(b=>`<div class="chip${b.m<1?' bad':''}">${b.n} <b>×${nf1.format(b.m)}</b> ${dur((b.until-now)/1000)}</div>`).join('');if($('#chips').dataset.h!==ch){$('#chips').dataset.h=ch;$('#chips').innerHTML=ch}
  const h=S.buys===0?'Eröffne deine Zeltwiese für 10 €':S.buys===1&&S.seasons===0?'Jede Stufe stellt etwas Neues auf den Platz':S.buys>1&&S.buys<4&&S.seasons===0?'Der runde Knopf kauft immer das Lohnendste':'';const H=$('#hint');$('#amt').hidden=S.buys<10&&!S.seasons;if(ev)H.hidden=true;else{H.hidden=!h;if(h)set('#hint',h)}
  if(dlgTick)dlgTick();
}

/* ---------- Ebenen ---------- */
const TABS={bTeam:'shTeam',bRes:'shRes',bSet:'shSet'};const scr={};let lastFocus=null,dlgTick=null;
const openSh=()=>Object.values(TABS).find(x=>!$('#'+x).hidden)||null;
const topLayer=()=>!$('#dlg').hidden?'dlg':openSh()?'sh':null;
function tabState(){const o=openSh();for(const b in TABS)$('#'+b).classList.toggle('on',TABS[b]===o);$('#bHome').classList.toggle('on',!o);for(const b of['bHome',...Object.keys(TABS)])$('#'+b).setAttribute('aria-current',$('#'+b).classList.contains('on')?'page':'false');
  const on=document.querySelector('.tb.on'),ind=$('.tbi'),bar=on.parentNode.getBoundingClientRect(),r=on.getBoundingClientRect();ind.style.setProperty('--l',(r.left-bar.left+4)+'px');ind.style.setProperty('--r',(bar.right-r.right+4)+'px');ind.style.opacity=1}
function showSh(id){for(const x of Object.values(TABS)){const e=$('#'+x);if(!e.hidden&&x!==id){scr[x]=e.scrollTop;e.hidden=true}}if(id){measure();const e=$('#'+id);e.hidden=false;RENDER[id]();e.scrollTop=scr[id]||0}shopH();tabState()}
function closeSh(){showSh(null)}
function openDlg(html,after){if($('#dlg').hidden)lastFocus=document.activeElement;$('#bx').innerHTML=`<button class="xb" data-x aria-label="Schließen">${X}</button>`+html;$('#dlg').hidden=false;$('#bx').scrollTop=0;$('#bx').style.animation='none';void $('#bx').offsetWidth;$('#bx').style.animation='';dlgTick=null;after&&after($('#bx'));$('#bx').focus({preventScroll:true})}
let onClose=null;function closeDlg(){if($('#dlg').hidden)return;$('#dlg').hidden=true;dlgTick=null;const f=onClose;onClose=null;f&&f();if(lastFocus&&lastFocus.isConnected)lastFocus.focus({preventScroll:true})}
const closeAll=()=>{closeDlg();closeSh()};
const goBack=()=>{const t=topLayer();if(t==='dlg')closeDlg();else if(t==='sh')closeSh()};
$('#dlg').addEventListener('click',e=>{if(e.target===$('#dlg')||e.target.closest('[data-x]'))closeDlg()});
$('#dlg').addEventListener('keydown',e=>{if(e.key!=='Tab')return;const f=[...$('#bx').querySelectorAll('button,textarea')].filter(x=>!x.disabled);if(!f.length)return;if(e.shiftKey&&(document.activeElement===f[0]||document.activeElement===$('#bx'))){e.preventDefault();f[f.length-1].focus()}else if(!e.shiftKey&&document.activeElement===f[f.length-1]){e.preventDefault();f[0].focus()}});
document.addEventListener('keydown',e=>{if(e.key==='Escape')goBack()});
{let sx=0,sy=0,ed=false;document.addEventListener('touchstart',e=>{const p=e.touches[0];sx=p.clientX;sy=p.clientY;ed=e.touches.length===1&&sx<22&&!!topLayer()},{passive:true});document.addEventListener('touchend',e=>{if(!ed)return;const p=e.changedTouches[0];if(p.clientX-sx>80&&Math.abs(p.clientY-sy)<70)goBack();ed=false},{passive:true})}
$('#bHome').onclick=()=>{if(openSh())closeSh();else camT=0};
for(const b in TABS)$('#'+b).onclick=()=>{if(!$('#'+TABS[b]).hidden)closeSh();else showSh(TABS[b])};
$('#nL').onclick=()=>camT=cam-VW*.7;$('#nR').onclick=()=>camT=cam+VW*.7;
/* Runder Hauptknopf: tippen kauft einmal, halten kauft weiter */
{let t=null,held=false;const go=q=>{closeSh();const B=best();if(B.b)return buy(B.b.i,B.b.n);if(!q){if(!B.t)toast('Hier ist alles ausgebaut. Schau dir das nächste Gebiet an.');else if(S.ar[S.area].lv[B.t.i]===0)toast('Gleich reicht es für: '+AREAS[S.area].st[B.t.i].n+', noch '+eur(B.t.c-S.cash));else buy(B.t.i,1)}return false};
const el=$('#bBuy');el.addEventListener('pointerdown',()=>{held=false;clearInterval(t);t=setTimeout(()=>{held=true;t=setInterval(()=>{if(!go(true))clearInterval(t)},190)},420)});
for(const e of['pointerup','pointerleave','pointercancel'])el.addEventListener(e,()=>{clearTimeout(t);clearInterval(t)});el.addEventListener('click',()=>{if(!held)go();held=false});el.addEventListener('contextmenu',e=>e.preventDefault())}

/* ---------- Blatt: Angebot ---------- */
const eff=m=>m.ty==='r'?'Ausbau '+nf0.format(mgVal(m)*100)+' % günstiger':(m.ty==='t'?'Tempo ':'Ertrag ')+pct(mgVal(m));
function openStation(i){
  const a=S.area,st=AREAS[a].st[i],l=S.ar[a].lv[i],m=mgOf(a,i),O=m&&S.mgr[m.id];
  if(!canBuy(a,i))return toast('Eröffne zuerst: '+AREAS[a].st[i-1].n);
  openDlg(`<h3 id="dlgT">${st.n}</h3><p class="sub">${l?'Stufe '+l+' von '+MAXLV+', ':''}${TAG[st.t]}</p>
   <div class="blk"><dl class="kv"><dt>Grundertrag</dt><dd>${eur(rawRate(a,i,l))}/s</dd>${m&&m.ty!=='r'?`<dt>${m.n}</dt><dd>×${nf2.format(mgMult(a,i))}</dd>`:''}<dt>Sterne und Forschung</dt><dd>×${nf2.format(starF()*resF())}</dd><dt>Wetter und Tageszeit</dt><dd id="dE"></dd><dt>Schub und Einsatz</dt><dd id="dS"></dd><dt class="s">Verdient gerade</dt><dd class="s" id="dR"></dd></dl></div>
   ${l?`<div class="blk"><button class="li" id="dM">${m?'<canvas></canvas>':''}<span class="t"><b>${m?m.n:'Kein Teammitglied'}</b><span>${m?eff(m):'Zuweisen, damit hier mehr verdient wird'}</span></span><i class="go"></i></button></div>`:''}
   ${m?'<button class="ib w" id="dA"></button>':''}<button class="ib w acc" id="dB"></button>`,bx=>{
    if(m)thumbF(bx.querySelector('.li canvas'),m,46);
    if(l)$('#dM').onclick=()=>pickMg(i);
    if(m)$('#dA').onclick=()=>{const n=Date.now();if((O.c||0)>n)return toast('Pause noch '+dur((O.c-n)/1000));O.e=n+EIN;O.c=n+EINP;save();closeDlg();camT=POS[i][0]-VW/2;float(POS[i][0],POS[i][1]-96,m.n+' legt los, ×3','#ffb703',1)};
    $('#dB').onclick=()=>{const n=amtFor(a,i);if(!n)return closeDlg();if(buy(i,n))closeDlg()};
    dlgTick=()=>{const n=Date.now(),e=$('#dE');if(!e)return;e.textContent='×'+nf2.format(envMult(a,i));$('#dS').textContent='×'+nf2.format(boostF()*(einOn(a,i)?3:1));$('#dR').textContent=eur(liveRate(a,i))+'/s';const q=amtFor(a,i),b=$('#dB'),c=q?costN(a,i,q):0;b.textContent=q?(l?q>1?q+' Stufen für ':'Ausbauen für ':'Eröffnen für ')+eurP(c):'Fertig';b.classList.toggle('no',q>0&&S.cash<c);if(m)$('#dA').textContent=(O.e||0)>n?'Einsatz läuft, '+dur((O.e-n)/1000):(O.c||0)>n?'Nächster Einsatz in '+dur((O.c-n)/1000):'Einsatz: 20 s dreifach verdienen'};dlgTick()})}
function pickMg(i){
  const a=S.area,k=a+'-'+i,own=MG.filter(m=>S.mgr[m.id]).sort((x,y)=>y.r-x.r||mgVal(y)-mgVal(x));
  openDlg(`<h3 id="dlgT">Wer hilft hier?</h3><p class="sub">${AREAS[a].st[i].n}. Jede Person arbeitet an einem Ort.</p>${own.length?own.map(m=>{const o=S.mgr[m.id];return`<button class="op${o.as===k?' on':''}" data-m="${m.id}"><canvas style="width:46px"></canvas><span class="t"><b>${o.as===k?'✓ ':''}${m.n}</b><span>${eff(m)}${o.as&&o.as!==k?' · gerade: '+where(o.as):''}</span></span></button>`}).join(''):'<div class="blk"><p>Noch niemand im Team. Alle 25 gekauften Stufen kommt eine Bewerbung, du öffnest sie unter „Team“.</p></div>'}${mgOf(a,i)?'<button class="ib w" id="mN">Niemand</button>':''}`,bx=>{
    bx.querySelectorAll('[data-m]').forEach(b=>{thumbF(b.querySelector('canvas'),mgById[b.dataset.m],46);b.onclick=()=>{assign(b.dataset.m,k);openStation(i)}});const n=$('#mN');if(n)n.onclick=()=>{const m=mgOf(a,i);if(m)S.mgr[m.id].as='';ui();openStation(i)}})}
const where=k=>{const[a,i]=k.split('-').map(Number);return AREAS[a].st[i].n};
function assign(id,k){for(const x in S.mgr)if(S.mgr[x].as===k&&x!==id){S.mgr[x].as='';S.mgr[x].e=0}if(S.mgr[id].as!==k)S.mgr[id].e=0;S.mgr[id].as=k;ui();save()}

/* ---------- Blatt: Einnahmen, Wetter, Gebiete, Saison ---------- */
$('#kInc').onclick=()=>openDlg(`<h3 id="dlgT">Einnahmen</h3><p class="sub">Was gerade wie viel bringt</p><div class="blk"><dl class="kv" id="iL"></dl></div><div class="blk"><dl class="kv"><dt>Sterne (${nf0.format(S.stars)})</dt><dd>×${nf2.format(starF())}</dd><dt>Forschung</dt><dd>×${nf2.format(resF())}</dd><dt>Abwesend</dt><dd>${nf0.format(offRate()*100)} %, bis ${offMax()/3600} h</dd></dl></div>`,()=>{dlgTick=()=>{const L=[];S.ar.forEach((x,a)=>{if(!x.o)return;if(a===S.area)x.lv.forEach((l,i)=>l&&L.push([AREAS[a].st[i].n,liveRate(a,i)]));else L.push(['Gebiet '+AREAS[a].name,x.lv.reduce((r,l,i)=>r+(l?liveRate(a,i):0),0)])});L.sort((x,y)=>y[1]-x[1]);$('#iL').innerHTML=(L.map(r=>`<dt>${r[0]}</dt><dd>${eur(r[1])}/s</dd>`).join('')||'<dt>Eröffne die Zeltwiese, dann geht es los.</dt><dd></dd>')+`<dt class="s">Zusammen</dt><dd class="s">${eur(allLive())}/s</dd>`};dlgTick()});
$('#kEnv').onclick=()=>openDlg(`<h3 id="dlgT">Wetter und Tageszeit</h3><p class="sub" id="wS"></p><div class="blk"><dl class="kv" id="wL"></dl></div><p class="sub" style="margin:14px 0 0">Ein Tag dauert 5 Minuten, das Wetter wechselt alle 2½ Minuten.</p>`,()=>{dlgTick=()=>{const w=weather(),left=WLEN-(Date.now()/1000)%WLEN;$('#wS').textContent='Jetzt: '+phase()+', '+WN[w]+(S.buys<12?'':'. Danach: '+WN[wAt(wIdx()+1)]+' in '+dur(left));const G={w:[],i:[],n:[]};AREAS[S.area].st.forEach((s,i)=>{if(G[s.t])G[s.t].push(i)});$('#wL').innerHTML=[['w','Sonne am Tag +30 %, Regen '+(S.res.r>2?'±0 %':'−30 %')],['i','Regen +40 %'],['n','Abend und Nacht +50 %']].map(([k,t])=>`<dt>${G[k].map(i=>AREAS[S.area].st[i].n).join(', ')}<br><small>${t}</small></dt><dd>×${nf2.format(envMult(S.area,G[k][0]))}</dd>`).join('')};dlgTick()});
function openAreas(){openDlg(`<h3 id="dlgT">Gebiete</h3><p class="sub">Alle eröffneten Gebiete verdienen gleichzeitig.</p>`+AREAS.map((A,a)=>{const o=S.ar[a].o,pr=a===nextArea();return`<button class="op${a===S.area?' on':''}" data-a="${a}"${!o&&!pr?' style="opacity:.55"':''}><canvas></canvas><span class="t"><b>${a===S.area?'✓ ':''}${A.name}</b><span>${o?'Ausbau '+nf0.format(areaLv(a)/(8*MAXLV)*100)+' %':A.sub}</span></span><span class="r">${o?eur(S.ar[a].lv.reduce((r,l,i)=>r+(l?liveRate(a,i):0),0))+'/s':eurP(A.cost)}</span></button>`}).join(''),bx=>bx.querySelectorAll('[data-a]').forEach(b=>{const a=+b.dataset.a;thumbB(b.querySelector('canvas'),a,[0,7,6,2][a],1,52,46);b.onclick=()=>{if(S.ar[a].o){if(a!==S.area){S.area=a;closeAll();goArea()}else closeDlg()}else if(a===nextArea())openArea(a);else toast('Eröffne zuerst: '+AREAS[a-1].name)}}))}
$('#bArea').onclick=openAreas;
$('#kStar').onclick=()=>{const gain=starGain();openDlg(`<h3 id="dlgT">Neue Saison</h3><p class="sub">Fang von vorn an und verdiene dauerhaft schneller. Jeder Stern bringt +3 % auf alle Einnahmen.</p><div class="blk"><dl class="kv"><dt>Deine Sterne</dt><dd>${nf0.format(S.stars)}, ×${nf2.format(starF())}</dd><dt>Neue Sterne jetzt</dt><dd>+${nf0.format(gain)}</dd><dt class="s">Danach</dt><dd class="s">×${nf2.format(1+.03*(S.stars+gain))}</dd></dl></div><div class="blk"><dl class="kv"><dt>Bleibt</dt><dd>Sterne, Team, Forschung</dd><dt>Beginnt neu</dt><dd>Geld, Stufen, Gebiete</dd></dl></div>${gain?'<button class="ib w acc hold" id="nS"><span>Halten: Neue Saison starten</span></button>':`<p class="sub" style="margin:14px 0 0">Ab 1 Mrd. € Einnahmen in dieser Saison gibt es die ersten Sterne. Bisher: ${eur(S.run)}.</p>`}`,()=>{const b=$('#nS');if(b)holdBtn(b,'Eine Sekunde gedrückt halten',()=>newSeason(gain))})};
/* Laufende Ereignisse und ihre Folgen beenden, wenn der Spielstand wechselt */
function clearRun(){if(ev)endEv();forceW=null;blackout=0;extraG=0;shake=0}
function newSeason(gain){const o=S,n=freshS();for(const k of['total','mgr','ads','pulls','buys','adn','fp','res','day','amt','eco','born','evn'])n[k]=o[k];n.stars=o.stars+gain;n.seasons=o.seasons+1;for(const k in n.mgr){n.mgr[k].as='';n.mgr[k].e=0}if(n.res.o>3)n.ar[0].lv[0]=5;S=n;clearRun();closeAll();goArea();save();burst(cam+VW/2,160,120,CONF,260);toast('Saison '+(S.seasons+1)+' beginnt mit '+nf0.format(S.stars)+' Sternen')}

/* ---------- Tabs: Team, Forschung, Optionen ---------- */
function newMg(){let r=Math.random(),k=0;if((S.pulls+1)%10===0){k=Math.random()<.17?3:2}else while(k<3&&(r-=RAR[k].p)>=0)k++;return pick(MG.filter(m=>m.r===k))}
const RENDER={
 shTeam(){const n=MG.filter(m=>S.mgr[m.id]).length,el=$('#shTeam'),left=25-S.adn,pi=10-S.pulls%10;
  el.innerHTML=`<h2>Team</h2><p class="lead">${n} von ${MG.length} Personen. Doppelte Bewerbungen machen jemanden stärker.</p><div class="grp"><button class="ib w ${S.ads?'acc':'no'}" id="tO">${S.ads?'Bewerbung öffnen ('+S.ads+')':'Keine Bewerbung da'}</button><p style="margin-top:10px">Nächste in ${left} ${left===1?'Stufe':'Stufen'}. Chancen: 60 % gewöhnlich, 28 % selten, 10 % episch, 2 % legendär. ${pi===1?'Die nächste ist mindestens episch.':'Spätestens in '+pi+' Bewerbungen kommt mindestens eine epische Person.'}</p></div><div class="grp">${[...MG].reverse().map(m=>{const o=S.mgr[m.id];return`<button class="li${o?'':' off'}" data-m="${m.id}"><canvas></canvas><span class="t"><b>${o?m.n:'Noch unbekannt'}</b><span><i class="rar" style="background:${RAR[m.r].c}"></i>${RAR[m.r].n}${o?', '+m.s:''}</span></span><span class="p">${o?eff(m).replace('Ausbau ','−').replace(' günstiger',''):''}<small>${o?(o.as?where(o.as):'frei')+(o.n>1?' · Stufe '+o.n:''):''}</small></span></button>`}).join('')}</div>`;
  el.querySelectorAll('.li').forEach(b=>{const m=mgById[b.dataset.m];thumbF(b.querySelector('canvas'),m,46);b.onclick=()=>S.mgr[m.id]?openMg(m):toast('Kommt mit etwas Glück über eine Bewerbung')});
  $('#tO').onclick=()=>{if(!S.ads)return toast('Noch '+left+' Stufen kaufen, dann kommt die nächste');S.ads--;const m=newMg();S.pulls++;const o=S.mgr[m.id];if(o)o.n=Math.min(99,o.n+1);else S.mgr[m.id]={n:1,as:''};save();openMg(m,o?2:1);RENDER.shTeam();ui()}},
 shRes(){const el=$('#shRes');el.innerHTML=`<h2>Forschung</h2><p class="lead">${nf0.format(S.fp)} ${S.fp===1?'Punkt':'Punkte'} verfügbar. Jeder große Ausbau (alle ${STEP} Stufen) bringt einen. Bleibt auch in einer neuen Saison.</p>`+TREE.map(t=>`<div class="grp"><h3>${t.n}</h3><p>${t.d}</p>${t.x.map((x,i)=>{const d=S.res[t.k]>i,c=S.res[t.k]===i;return`<div class="nd ${d?'done':c?'cur':'lock'}"><span class="o">${d?CHK:i+1}</span><span class="t"><b>${x[0]}</b><span>${x[1]}</span></span>${c?`<button class="ib${S.fp>=RCOST[i]?' acc':' no'}" data-r="${t.k}">${RCOST[i]} Punkte</button>`:''}</div>`}).join('')}</div>`).join('');
  el.querySelectorAll('[data-r]').forEach(b=>b.onclick=()=>{const k=b.dataset.r,c=RCOST[S.res[k]];if(S.fp<c)return toast('Es fehlen noch '+(c-S.fp)+' Forschungspunkte');S.fp-=c;S.res[k]++;haptic(20);save();ui();const y=el.scrollTop;RENDER.shRes();el.scrollTop=y;toast(TREE.find(t=>t.k===k).x[S.res[k]-1][0]+' erforscht')})},
 shSet(){const el=$('#shSet'),d=new Intl.DateTimeFormat('de-DE').format(S.born);el.innerHTML=`<h2>Optionen</h2><p class="lead">${saveOk?'Spielstand wird automatisch auf diesem Gerät gespeichert.':'Speichern klappt in diesem Browser gerade nicht. Sichere deinen Stand unten.'}</p>
  <h3 class="gh">Anzeige</h3><div class="grp"><button class="sw" role="switch" aria-checked="${!!S.eco}" id="oE"><span>Akku sparen<small>Weniger Gäste, weniger Bilder pro Sekunde</small></span><i></i></button></div>
  <h3 class="gh">Dein Platz</h3><div class="grp"><dl class="kv"><dt>Eröffnet am</dt><dd>${d}</dd><dt>Saison</dt><dd>${S.seasons+1}</dd><dt>Insgesamt verdient</dt><dd>${eur(S.total)}</dd><dt>Gekaufte Stufen</dt><dd>${nf0.format(S.buys)}</dd><dt>Gemeisterte Ereignisse</dt><dd>${nf0.format(S.evn)}</dd></dl></div>
  <h3 class="gh">Datensicherung</h3><div class="grp"><p>Kopiere den Code und bewahre ihn auf, zum Beispiel in Notizen. Damit ziehst du auch auf ein anderes Gerät um.</p><label class="f" for="oT">Sicherungscode</label><textarea id="oT" maxlength="20000" spellcheck="false" autocomplete="off"></textarea><div class="two2" style="margin-top:8px"><button class="ib" id="oC">Sicherung kopieren</button><button class="ib hold" id="oI"><span>Halten: Einspielen</span></button></div></div>
  <h3 class="gh">Zurücksetzen</h3><div class="grp"><button class="ib w danger hold" id="oD"><span>Halten: Spielstand löschen</span></button><p style="margin-top:8px">Löscht alles, auch Sterne, Team und Forschung.</p></div>`;
  $('#oE').onclick=()=>{S.eco=S.eco?0:1;$('#oE').setAttribute('aria-checked',!!S.eco);save()};
  $('#oC').onclick=async()=>{save();const c=btoa(JSON.stringify(S));$('#oT').value=c;try{await navigator.clipboard.writeText(c);toast('Sicherung kopiert')}catch(e){$('#oT').focus();$('#oT').select();toast('Code steht im Feld, bitte von Hand kopieren')}};
  holdBtn($('#oI'),'Code ins Feld einfügen, dann gedrückt halten',()=>{let x;try{x=JSON.parse(atob($('#oT').value.trim()))}catch(e){}if(!x||x.v!==1||!Array.isArray(x.ar))return toast('Das ist kein gültiger Code. Kopiere ihn vollständig.');swap(cleanS(x),'Sicherung eingespielt')});
  holdBtn($('#oD'),'Zum Löschen eine Sekunde halten',()=>swap(freshS(),'Spielstand gelöscht'))}};
function swap(n,msg){const old=S;S=n;S.last=Date.now();clearRun();closeAll();goArea();save();toastAct(msg,'Rückgängig',()=>{S=old;clearRun();closeAll();goArea();save()})}
function openMg(m,neu){const o=S.mgr[m.id];openDlg(`<div class="pop"><canvas></canvas><h3 id="dlgT">${neu===2?m.n+' ist jetzt Stufe '+o.n:m.n}</h3><p class="sub"><i class="rar" style="background:${RAR[m.r].c}"></i>${RAR[m.r].n}, ${m.s}</p></div><div class="blk"><dl class="kv"><dt>Wirkung</dt><dd>${eff(m)}</dd><dt>Arbeitet bei</dt><dd>${o.as?where(o.as):'noch niemandem'}</dd></dl></div><p class="sec">Einsetzen in ${AREAS[S.area].name}</p>${owned().map(i=>{const k=S.area+'-'+i,c=mgOf(S.area,i);return`<button class="op${o.as===k?' on':''}" data-k="${k}"><canvas></canvas><span class="t"><b>${o.as===k?'✓ ':''}${AREAS[S.area].st[i].n}</b><span>${c&&c!==m?'ersetzt '+c.n:'Stufe '+S.ar[S.area].lv[i]}</span></span></button>`}).join('')}`,bx=>{thumbF(bx.querySelector('.pop canvas'),m,150);bx.querySelectorAll('[data-k]').forEach(b=>{const i=+b.dataset.k.split('-')[1];thumbB(b.querySelector('canvas'),S.area,i,S.ar[S.area].lv[i],52,46);b.onclick=()=>{assign(m.id,b.dataset.k);closeDlg();toast(m.n+' arbeitet jetzt bei '+where(b.dataset.k))}});onClose=()=>{if(!$('#shTeam').hidden){const y=$('#shTeam').scrollTop;RENDER.shTeam();$('#shTeam').scrollTop=y}}})}

/* ---------- Zufallsereignisse ---------- */
const secs=n=>Math.max(20,allLive()/boostF()*n),price=n=>Math.min(S.cash*.5,secs(n));
const boost=(n,m,s)=>{S.bo=S.bo.filter(b=>b.n!==n);S.bo.push({n,m,until:Date.now()+s*1000})};
const gift=(n,t)=>{const v=secs(n);earn(v);float(cam+VW/2,180,(t||'')+' +'+eur(v),'#a5e65a',1);burst(cam+VW/2,170,30,['#ffd166','#ffe066','#f4a62a'],140)};
const pay=v=>{S.cash=Math.max(0,S.cash-v)};
const EVS=[
 {t:'Ein Reisebus sucht einen Platz',d:'40 Leute, alle hungrig.',a:()=>['Aufnehmen','×2 für 60 s'],b:()=>['Parkgebühr kassieren','sofort +'+eur(secs(30))],A(){newCar('bus');extraG=12;setTimeout(()=>extraG=0,60e3);boost('Reisegruppe',2,60)},B(){newCar('bus');cars[cars.length-1].st=2;gift(30)}},
 {t:'Ein Sturm zieht auf',X(){this.B()},d:'Der Himmel wird dunkel, die Planen flattern.',pre(){forceW={w:'sturm',until:Date.now()+50e3};shake=3},a(){this.p=price(12);return['Zelte sichern','kostet '+eurP(this.p),this.p]},b:()=>['Abwarten','50 %: Schäden, ×0,6 für 45 s'],A(){pay(this.p);toast('Alles festgezurrt, nichts passiert')},B(){if(Math.random()<.5){boost('Sturmschäden',.6,45);shake=6}else toast('Glück gehabt, der Sturm zieht vorbei')}},
 {t:'Stromausfall',X(){boost('Kein Strom',.7,30);toast('Niemand hat sich um den Strom gekümmert')},d:'Der ganze Platz ist dunkel.',pre(){blackout=Date.now()+60e3},a:()=>['Selbst reparieren','60 %: sofort an, sonst ×0,7 für 30 s'],b(){this.p=price(15);return['Elektriker rufen',eurP(this.p)+', danach ×1,5 für 60 s',this.p]},A(){if(Math.random()<.6){blackout=0;toast('Sicherung wieder drin, Licht an')}else{blackout=Date.now()+30e3;boost('Kein Strom',.7,30)}},B(){pay(this.p);blackout=0;boost('Neue Leitungen',1.5,60)}},
 {t:'Eine Reisebloggerin ist da',d:'Sie möchte kostenlos übernachten.',a(){this.p=price(20);return['Einladen',eurP(this.p)+', danach ×2,5 für 60 s',this.p]},b:()=>['Normal zahlen lassen','sofort +'+eur(secs(20))],A(){pay(this.p);boost('Guter Bericht',2.5,60);extraG=8;setTimeout(()=>extraG=0,60e3)},B(){gift(20)}},
 {t:'Waschbären in der Küche',d:'Drei Stück, und sie sind nicht scheu.',a:()=>['Gäste zuschauen lassen','×1,5 für 90 s'],b:()=>['Verscheuchen','Fund hinter der Tonne, +'+eur(secs(35))],A(){boost('Waschbär-Show',1.5,90)},B(){gift(35)}},
 {t:'Die Nachbarn planen ein Fest',d:'Kurz und laut oder lang und gemütlich?',a:()=>['Große Party','×3 für 30 s'],b:()=>['Gemütlicher Abend','×1,5 für 90 s'],A(){boost('Party',3,30);let k=0;const f=setInterval(()=>{burst(cam+rnd(.2,.8)*VW,rnd(30,110),34,CONF,130);if(++k>12)clearInterval(f)},900)},B(){boost('Lagerfeuerabend',1.5,90)}},
 {t:'Jemand fragt nach Arbeit',d:'Rucksack, Gitarre, gute Laune.',a:()=>['Gespräch führen','+1 Bewerbung'],b:()=>['Heute aushelfen lassen','×2 für 45 s'],A(){S.ads++;toast('Neue Bewerbung im Team')},B(){boost('Aushilfe',2,45)}},
 {t:'Ein Hund ist ausgebüxt',d:'Zuletzt gesehen in der Nähe der Würstchen.',pre(){dogs.push({x:cam+20,y:PY,d:1,ph:0,c:pick(['#c98a3d','#f3dfba','#5a3a22']),l:40})},a:()=>['Selbst suchen','60 %: Finderlohn '+eur(secs(70))],b:()=>['Durchsage machen','sicher +'+eur(secs(30))],A(){if(Math.random()<.6)gift(70,'Gefunden!');else toast('Er kam von allein zurück, satt und zufrieden')},B(){gift(30)}},
 {t:'Das Tourismusamt schaut vorbei',d:'Sie prüfen, wie gepflegt der Platz ist.',a:()=>['Alles zeigen','50 %: +1 Forschungspunkt'],b:()=>['Kaffee anbieten','Zuschuss, +'+eur(secs(30))],A(){if(Math.random()<.5){S.fp++;toast('Prüfung bestanden, +1 Forschungspunkt')}else toast('Freundlich, aber ohne Ergebnis')},B(){gift(30)}}];
let ev=null,evIn=50,lastE=-1;
function startEv(k){if(k===undefined){do k=Math.random()*EVS.length|0;while(k===lastE)}lastE=k;const E=EVS[k];ev={E,until:performance.now()+25e3};E.pre&&E.pre();const A=E.a(),B=E.b(),el=$('#ev');
  el.innerHTML=`<h3>${E.t}</h3><p>${E.d}</p><div class="two"><button><b>${A[0]}</b><span>${A[1]}</span></button><button><b>${B[0]}</b><span>${B[1]}</span></button></div><div class="tm"><i></i></div>`;el.hidden=false;$('#hint').hidden=true;
  el.querySelectorAll('.two button').forEach((b,i)=>b.onclick=()=>{if(!ev)return;const c=(i?B:A)[2]||0;if(S.cash<c)return toast('Noch '+eurP(c-S.cash));endEv();S.evn++;i?E.B():E.A();ui()})}
function endEv(){ev=null;$('#ev').hidden=true;evIn=rnd(90,150)}

/* ---------- Ablauf ---------- */
function tick(dt){
  const now=Date.now();
  S.ar.forEach((A,a)=>{if(!A.o)return;for(let i=0;i<8;i++){if(!A.lv[i])continue;const r=liveRate(a,i);if(a!==S.area){earn(r*dt);continue}
    const fast=(einOn(a,i)?3:1)*tempo(a,i);prog[i]+=dt/CYC[i]*fast;if(prog[i]>=1){const n=Math.floor(prog[i]);prog[i]-=n;const v=r/fast*CYC[i]*n;earn(v);if(!document.hidden&&vis(POS[i][0]))float(POS[i][0]+rnd(-14,14),POS[i][1]-62,'+'+eur(v),'#ffe98a')}}});
  if(ev){const l=(ev.until-performance.now())/25e3;if(l<=0){const E=ev.E;endEv();E.X&&E.X()}else $('#ev .tm i').style.transform='scaleX('+l+')'}
  else if(S.buys>=8&&!topLayer()){evIn-=dt;if(evIn<=0)startEv()}
  stepCars(dt);const want=wantG();if(guests.length>want+3){const o=guests.find(q=>q.w>0&&q.st>=0);if(o)o.left=0}
  for(const o of guests)stepGuest(o,dt);guests=guests.filter(o=>!o.gone);
  for(const o of dogs){o.l-=dt;o.ph+=dt*9;if(!o.t||Math.hypot(o.t[0]-o.x,o.t[1]-o.y)<6)o.t=o.l>0?[cam+rnd(.1,.9)*VW,PY+rnd(-10,10)]:[-40,PY];const dx=o.t[0]-o.x,dy=o.t[1]-o.y,d=Math.hypot(dx,dy)||1;o.x+=dx/d*90*dt;o.y+=dy/d*90*dt;o.d=dx>0?1:-1}dogs=dogs.filter(o=>o.l>-20&&o.x>-30);
}
let lt=0,acc=0,uiT=0,svT=0;
function frame(t){
  requestAnimationFrame(frame);if(document.hidden)return;const d=(t-lt)/1000;const min=camT!==null||floats.some(f=>f.big)?0:S.eco?1/21:1/40;if(d<min)return;lt=t;const dt=Math.min(.25,d);
  tick(dt);if(!openSh())draw(dt);uiT+=dt;svT+=dt;if(uiT>.2){uiT=0;ui()}if(svT>8){svT=0;save()}
}
/* Zurück nach einer Pause: Einnahmen nachrechnen */
function welcome(){
  const s=Math.max(0,(Date.now()-S.last)/1000);S.last=Date.now();let bonus=false;const day=new Date().toDateString();if(S.day!==day){if(S.day&&S.buys>0){S.ads++;bonus=true}S.day=day}
  const r=allBase();if(s<60){earn(r*s);save();if(bonus)toast('Tagesgeschenk: 1 Bewerbung');return}
  const v=r*offRate()*Math.min(s,offMax());if(!(v>0)){save();return}earn(v);save();
  openDlg(`<h3 id="dlgT">Willkommen zurück</h3><p class="sub">Du warst ${dur(s)} weg. Dein Platz lief weiter.</p><div class="big">+${eur(v)}</div><p class="sub" style="margin:8px 0 0">Abwesend gibt es ${nf0.format(offRate()*100)} % der Einnahmen, höchstens für ${offMax()/3600} Stunden.${bonus?' Dazu ein Tagesgeschenk: 1 Bewerbung fürs Team.':''}</p><button class="ib w acc" data-x>Weiter geht’s</button>`)}
document.addEventListener('visibilitychange',()=>{if(document.hidden)save();else{lt=performance.now();const o=LS.get('state');/* in einem anderen Tab weitergespielt? */if(o&&o.last>S.last){S=cleanS(o);clearRun();closeAll();goArea()}welcome();measure();if(swReg)swReg.update().catch(()=>{})}});
addEventListener('pagehide',save);
function measure(){document.documentElement.style.setProperty('--app-h',innerHeight+'px');document.documentElement.style.setProperty('--hdr',$('.top').offsetHeight+'px');shopH()}
/* Meldungen stehen über den Karten, damit sie keinen Kaufknopf verdecken */
function shopH(){document.documentElement.style.setProperty('--shop',(openSh()||!$('#dlg').hidden?0:Math.max(0,$('#shop').offsetHeight-parseFloat(getComputedStyle($('#shop')).paddingBottom)+10))+'px')}
let swReg=null;if('serviceWorker'in navigator&&location.protocol==='https:')navigator.serviceWorker.register('sw.js').then(r=>swReg=r).catch(()=>{});

S=cleanS(LS.get('state'));measure();new ResizeObserver(()=>{measure();resize();tabState()}).observe($('#scene'));resize();goArea();tabState();welcome();
requestAnimationFrame(t=>{lt=t;frame(t+50)});
