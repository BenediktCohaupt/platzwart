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
let tt;function toast(m){shopH();const t=$('#toast');t.textContent=m;t.classList.add('on');clearTimeout(tt);tt=setTimeout(hideT,3200)}
function hideT(){const t=$('#toast');t.classList.remove('on');const b=t.querySelector('.ta');if(b)b.remove()}
function toastAct(m,label,fn){toast(m);const t=$('#toast'),b=document.createElement('button');b.className='ta';b.textContent=label;b.onclick=()=>{hideT();fn()};t.appendChild(b);clearTimeout(tt);tt=setTimeout(hideT,7000)}
/* Eine Sekunde halten oder zweimal bewusst tippen (so geht es auch mit VoiceOver) */
function holdBtn(el,label,action){let t=null,done=false,arm=0;const sp=el.querySelector('span'),tx=sp.textContent;
  const run=()=>{done=true;arm=0;sp.textContent=tx;haptic(20);action()},stop=()=>{clearTimeout(t);t=null;el.classList.remove('ing')};
  el.addEventListener('pointerdown',e=>{if(t||e.isPrimary===false)return;done=false;el.classList.add('ing');t=setTimeout(()=>{stop();run()},1000)});
  for(const ev of['pointerup','pointerleave','pointercancel'])el.addEventListener(ev,stop);
  el.addEventListener('click',()=>{if(done){done=false;return}const n=Date.now();if(arm&&n-arm>350&&n-arm<5000)return run();if(arm&&n-arm<=350)return;arm=n;sp.textContent='Noch einmal tippen: '+tx.replace('Halten: ','');toast(label);setTimeout(()=>{if(arm===n){arm=0;sp.textContent=tx}},5000)});
  el.addEventListener('contextmenu',e=>e.preventDefault())}

/* ---------- Speichern ---------- */
let saveOk=true;const save=()=>{S.last=Date.now();saveOk=LS.set('state',S)};
/* ---------- Bilder in der Oberfläche ---------- */
const pimg=(n,c,alt)=>`<img class="${c||''}" src="img/${n}.webp?v=${BV}" alt="${alt||''}" draggable="false">`;
const face=(m,c)=>pimg('m_'+m.id,'fc '+(c||''))+'';
const ring=m=>`style="--rc:${RAR[m.r].c}"`;
/* ---------- Bauen ---------- */
const canBuy=(a,i)=>i===0||plan(a,i).l>0||plan(a,i-1).l>0;
const firstLocked=a=>S.ar[a].lv.findIndex((l,i)=>!plan(a,i).l);
const ms=t=>dur(t/1000);
const free=()=>slots()-S.q.length;
const nextDone=()=>{const n=Date.now(),e=S.q.filter(j=>j.end).map(j=>j.end-n);return e.length?Math.max(0,Math.min(...e)):0};
/* Etwas ausprobieren, ohne es zu speichern: liefert die Einnahmen mit geänderter Stufe, Entscheidung oder Person */
function tryRate(a,i,l,ch,all){const A=S.ar[a],o=[A.lv[i],A.ch[i]];A.lv[i]=l;A.ch[i]=ch;let r=0;if(all==='alles')r=allLive();else if(all)for(let k=0;k<8;k++)r+=A.lv[k]?liveRate(a,k):0;else r=liveRate(a,i);A.lv[i]=o[0];A.ch[i]=o[1];return r}
const gainOf=(a,i,c)=>{const p=plan(a,i);return tryRate(a,i,p.l+1,p.ch+(isStage(p.l+1)?c||'g':''))-tryRate(a,i,p.l,p.ch)};
const short=c=>{const r=allLive();return'Noch '+eurP(c-S.cash)+(r>0?', etwa '+dur((c-S.cash)/r):'')};
function order(a,i,ch){
  const p=plan(a,i);if(!S.ar[a].o)return false;if(!canBuy(a,i)){toast('Eröffne zuerst: '+AREAS[a].st[i-1].n);return false}
  if(p.l>=MAXLV){toast('Hier ist schon alles ausgebaut');return false}
  if(free()<0){toast('Erst müssen '+(1-free())+' Baustellen fertig werden');return false}
  if(free()<1){toast('Alle Trupps haben zu tun. Der nächste ist in '+ms(nextDone())+' frei.');return false}
  const c=cost(a,i);if(S.cash<c){toast(short(c));return false}
  if(isStage(p.l+1)&&!ch){openChoice(a,i);return false}
  const d=buildMs(a,i);S.cash-=c;S.q.push({a,i,d,ch:isStage(p.l+1)?ch:'',end:0});runQueue(Date.now());haptic(8);
  if(a===S.area)camT=POS[i][0]-VW/2;save();drawCards();ui();return true}
/* Großer Ausbau: zwei Möglichkeiten mit den echten Zahlen */
function openChoice(a,i){
  const p=plan(a,i),n=Math.floor((p.l+1)/STEP),st=AREAS[a].st[i],c=cost(a,i),now1=tryRate(a,i,p.l,p.ch),nowA=tryRate(a,i,p.l,p.ch,1);
  openDlg(`<h3 id="dlgT">${st.n}: großer Ausbau</h3><p class="sub">Entscheide dich, das bleibt für diese Saison so. Kosten ${eurP(c)}, Bauzeit ${ms(buildMs(a,i))}.</p><div class="chs">${pairOf(n).map(k=>{const C=CH[k],h=tryRate(a,i,p.l+1,p.ch+k),A=tryRate(a,i,p.l+1,p.ch+k,1);return`<div class="chc">${pimg(bName(a,i,p.l+1),'bi')}<b>${C.n}</b><p>${C.d}</p><dl class="kv"><dt>${st.n}</dt><dd>+${eur(h-now1)}/s</dd><dt>Ganzes Gebiet</dt><dd class="up">+${eur(A-nowA)}/s</dd><dt>Nächste 5 Stufen</dt><dd${k==='k'?' class="up">35 % günstiger':'>zum normalen Preis'}</dd></dl><button class="ib w acc" data-c="${k}">${C.n}</button></div>`}).join('')}</div><p class="sub hp">Jeder große Ausbau in ${AREAS[a].name} bringt außerdem ${helpT(a,1)}.</p>`,bx=>bx.querySelectorAll('[data-c]').forEach(b=>b.onclick=()=>{if(order(a,i,b.dataset.c))closeDlg()}))}
/* Bonus eines Gebiets in Worten, für n große Ausbauten */
const helpT=(a,n)=>{const v=nf0.format(Math.round(n*HELP[a].v*100));return a===1?v+' % kürzere Bauzeit überall':a===0?'+'+v+' % Einnahmen in allen Gebieten':a===2?'+'+v+' % Teamwirkung überall':'+'+v+' % Wirkung deiner Sterne'};
/* Hauptknopf: drei begründete Vorschläge statt blind kaufen */
function ideas(){
  const L=[];S.ar.forEach((A,a)=>{if(A.o)for(let i=0;i<8;i++){const p=plan(a,i);if(p.l<MAXLV&&canBuy(a,i)){const c=cost(a,i),g=gainOf(a,i);L.push({a,i,c,g,t:c/Math.max(g,1e-9),st:isStage(p.l+1),l:p.l})}}});if(!L.length)return[];
  const wait=S.cash+allLive()*60,near=L.filter(x=>x.c<=wait),R=near.length?near:[...L].sort((x,y)=>x.c-y.c).slice(0,3),out=[],add=(x,w)=>{if(x&&!out.some(o=>o.a===x.a&&o.i===x.i))out.push({...x,w})};
  add([...R].sort((x,y)=>x.t-y.t)[0],'Zahlt sich am schnellsten aus');add([...R].sort((x,y)=>y.g-x.g)[0],'Bringt am meisten dazu');
  add([...L].filter(x=>x.a!==S.area&&x.c<=wait).sort((x,y)=>(STEP-1-x.l%STEP)-(STEP-1-y.l%STEP)||x.c-y.c)[0],'Nächster Schritt zum Bonus für alle Gebiete');
  add([...R].filter(x=>x.st).sort((x,y)=>x.c-y.c)[0],'Großer Ausbau, bringt Forschung');add([...R].sort((x,y)=>x.c-y.c)[0],'Günstigster Schritt');return out.slice(0,4)}
const queueHtml=()=>`<div class="qs">${Array.from({length:Math.max(slots(),S.q.length)},(_,n)=>{const j=S.q[n];return`<div class="qi${j?'':' em'}">${j?pimg(bName(j.a,j.i,Math.max(1,S.ar[j.a].lv[j.i]))):''}<span><b>${j?AREAS[j.a].st[j.i].n:n<crews()?'Trupp frei':'Warteplatz'}</b><small data-q="${n}"></small></span></div>`}).join('')}</div>`;
const queueTick=()=>document.querySelectorAll('#bx [data-q]').forEach(e=>{const j=S.q[+e.dataset.q];e.textContent=!j?'':j.end?'fertig in '+ms(Math.max(0,j.end-Date.now())):'wartet, '+ms(j.d)});
function openBuild(){
  const L=ideas();openDlg(`<h3 id="dlgT">Was bauen wir?</h3><p class="sub">${crews()===1?'Ein Bautrupp arbeitet':crews()+' Bautrupps arbeiten'} für dich.</p>${queueHtml()}${L.length?'<p class="sec">Vorschläge</p>':''}${L.map((x,k)=>{const st=AREAS[x.a].st[x.i],w=whatsNew(x.a,x.i,x.l+1);return`<button class="op" data-k="${k}">${pimg(bName(x.a,x.i,x.l+1),'bi')}<span class="t"><em>${x.w}</em><b>${st.n}${x.a!==S.area?' ('+AREAS[x.a].name+')':''}</b><span>${w.t}<br><i>+${eur(x.g)}/s</i>, Bauzeit ${ms(buildMs(x.a,x.i))}</span></span><span class="r${S.cash>=x.c?' ok':''}">${eurP(x.c)}</span></button>`}).join('')||'<div class="blk"><p>Hier ist alles ausgebaut. Starte eine neue Saison oder eröffne das nächste Gebiet.</p></div>'}`,bx=>{let n0=S.q.length;
    bx.querySelectorAll('[data-k]').forEach(b=>b.onclick=()=>{const x=L[+b.dataset.k];if(order(x.a,x.i))closeDlg()});dlgTick=()=>{/* nur die Baustellen neu zeichnen, damit unter dem Finger nichts wegspringt */if(S.q.length!==n0){n0=S.q.length;bx.querySelector('.qs').outerHTML=queueHtml()}queueTick();bx.querySelectorAll('[data-k]').forEach(b=>b.querySelector('.r').classList.toggle('ok',S.cash>=L[+b.dataset.k].c))};queueTick()})}
$('#bBuy').onclick=()=>{closeSh();openBuild()};
/* ---------- Karten ---------- */
const TAG={w:'mag Sonne',i:'mag Regen',n:'mag den Abend',d:'läuft immer gleich'},TAGP={w:'Orte für Sonne und Wasser',i:'Orte für Regentage',n:'Orte für den Abend',d:'Orte, die immer laufen'};
function buildShop(){
  const a=S.area,el=$('#shop');el.innerHTML=AREAS[a].st.map((s,i)=>`<div class="card" data-i="${i}"><button class="inf"><span class="hd"><span class="th"></span><span><span class="nm">${s.n}</span><span class="lv"></span></span></span><span class="nw"></span></button><div class="sb"><i></i></div><button class="buy"></button></div>`).join('')+'<div class="card" id="cNext"></div>';
  el.scrollTo(0,0);drawCards();drawNext();const n=firstLocked(a);if(n>1)el.scrollLeft=el.children[n-1].offsetLeft-12}
function drawCards(){for(let i=0;i<8;i++)drawCard(i)}
function drawCard(i){
  const a=S.area,c=$('#shop').children[i],l=S.ar[a].lv[i];if(!c)return;const b=bName(a,i,Math.max(1,l));
  if(c.dataset.b!==b){c.dataset.b=b;c.querySelector('.th').innerHTML=pimg(b)}
  c.classList.toggle('new',!l);c.querySelector('.lv').textContent=l?'Stufe '+l+' von '+MAXLV:'Neues Angebot';c.classList.toggle('lock',!canBuy(a,i));c.classList.toggle('full',l>=MAXLV);
  c.dataset.k='';priceCard(i)}
function priceCard(i){
  const a=S.area,c=$('#shop').children[i],l=S.ar[a].lv[i],p=plan(a,i),b=c.querySelector('.buy'),J=S.q.find(j=>j.a===a&&j.i===i);let bt,ok=false,tx,bar=l>=MAXLV?1:l%STEP/STEP;
  if(J){const left=Math.max(0,(J.end||Date.now()+J.d)-Date.now());bar=1-left/J.d}c.classList.toggle('busy',!!J);
  if(!canBuy(a,i)){bt='Gesperrt';tx='Eröffne zuerst: '+AREAS[a].st[i-1].n}
  else if(p.l>=MAXLV){bt=J?'Letzter Ausbau':'Voll ausgebaut';tx='<em>'+eur(liveRate(a,i))+'/s</em>'}
  else{const k=cost(a,i),w=whatsNew(a,i,p.l+1);ok=S.cash>=k&&free()>0;bt=eurP(k);tx='<span>'+(w.ty==='stage'?'Großer Ausbau, du wählst':esc(w.t.replace('Eröffnung mit ','')))+'</span><span><em>'+(w.ty==='stage'?'ab ':'')+'+'+eur(gainOf(a,i,w.ty==='stage'?pairOf(Math.floor((p.l+1)/STEP))[1]:''))+'/s</em>, '+ms(buildMs(a,i))+'</span>'}
  if(J)tx='<strong>'+(J.end?'Im Bau, '+ms(Math.max(0,J.end-Date.now())):'Wartet auf einen Trupp')+'</strong><span>'+(p.l<MAXLV?'Danach: '+esc(whatsNew(a,i,p.l+1).t.replace('Großer Ausbau: Du entscheidest','großer Ausbau')):'')+'</span>';
  c.querySelector('.sb i').style.transform='scaleX('+bar+')';const key=bt+ok+tx;if(c.dataset.k===key)return;c.dataset.k=key;b.textContent=bt;b.classList.toggle('ok',ok);c.querySelector('.nw').innerHTML=tx;c.querySelector('.inf').setAttribute('aria-label',AREAS[a].st[i].n+', '+c.querySelector('.lv').textContent+'. '+[...c.querySelector('.nw').childNodes].map(n=>n.textContent).join(', '));b.setAttribute('aria-label',AREAS[a].st[i].n+' ausbauen, '+bt)}
function nextArea(){return S.ar.findIndex(x=>!x.o)}
const AI=[0,7,2,2];
function drawNext(){const n=nextArea(),c=$('#cNext');if(!c)return;if(n<0){c.hidden=true;return}c.hidden=false;const A=AREAS[n];
  c.innerHTML=`<button class="inf" id="nxI"><span class="hd"><span class="th">${pimg('b'+n+AI[n]+'0')}</span><span><span class="nm">${A.name}</span><span class="lv">Neues Gebiet</span></span></span><span class="nw">${A.sub}. Bringt ${HELP[n].d}.</span></button><div class="sb"><i></i></div><button class="buy" id="nxB">${eurP(A.cost)}</button>`;$('#nxI').onclick=()=>openAreas();$('#nxB').onclick=()=>openArea(n)}
function openArea(n){const A=AREAS[n];if(S.cash<A.cost)return toast(short(A.cost));S.cash-=A.cost;S.ar[n].o=1;S.area=n;closeAll();goArea();setTimeout(()=>{burst(cam+VW/2,170,90,CONF,240);float(cam+VW/2,170,A.name+' eröffnet','#ffe066',1)},200);save()}
function goArea(){enterArea();buildShop();ui()}
$('#shop').addEventListener('click',e=>{const c=e.target.closest('.card');if(!c||c.id==='cNext')return;const i=+c.dataset.i;if(e.target.closest('.buy'))order(S.area,i);else{camT=POS[i][0]-VW/2;openStation(i)}});

/* ---------- Anzeige auffrischen ---------- */
const set=(s,t)=>{const e=$(s);if(e.textContent!==t)e.textContent=t};
function ui(){
  const a=S.area,now=Date.now();set('#tArea',AREAS[a].name);set('#tCash',eur(S.cash));set('#tInc',eur(allLive()));set('#tEnvL',phase());set('#tEnv',wName(weather()));
  const sg=starGain();set('#tStar',nf0.format(S.stars)+(sg?' (+'+nf0.format(sg)+')':''));
  const p=areaLv(a)/(8*MAXLV);$('#pbx i').style.transform='scaleX('+p+')';$('#pbx').setAttribute('aria-valuenow',Math.round(p*100));
  for(let i=0;i<8;i++)priceCard(i);const n=nextArea();if(n>0&&$('#nxB')){$('#nxB').classList.toggle('ok',S.cash>=AREAS[n].cost);$('#cNext .sb i').style.transform='scaleX('+Math.min(1,S.cash/AREAS[n].cost)+')'}
  const sc=$('#sc'),J=S.q.find(j=>j.end);sc.classList.toggle('ok',S.q.length<crews());$('.rg circle').style.strokeDashoffset=157*(J?Math.max(0,J.end-now)/J.d:1);const db=$('#dBuy');db.hidden=!S.q.length;db.textContent=S.q.length+'/'+slots();
  const dt=$('#dTeam'),nt=S.ads+(S.pend.length?1:0);dt.hidden=!nt;dt.textContent=nt>9?'9+':nt;const rn=TREE.filter(t=>canRes(t)&&S.fp>=t.c).length,dr=$('#dRes');dr.hidden=!rn;dr.textContent=rn;
  $('#nL').classList.toggle('off',cam<8);$('#nR').classList.toggle('off',cam>WW-VW-8);
  S.bo=S.bo.filter(b=>b.until>now);const hs=hsArea(),ch=(hs>=0?`<div class="chip">Hochsaison${hs===a?'':': '+AREAS[hs].name} <b>×2</b>, ${dur((HSL-now%HSL)/1000)}</div>`:'')+S.bo.map(b=>`<div class="chip${b.m<1?' bad':''}">${b.n} <b>×${nf1.format(b.m)}</b> ${dur((b.until-now)/1000)}</div>`).join('');if($('#chips').dataset.h!==ch){$('#chips').dataset.h=ch;$('#chips').innerHTML=ch}
  const h=S.seasons?'':!S.buys&&!S.q.length?'Eröffne deine Zeltwiese':!S.buys?'Dein Bautrupp legt los':S.buys<3?'Der runde Knopf macht Vorschläge, was sich lohnt':S.buys===4&&S.q.length===0?'Großer Ausbau: Jetzt darfst du entscheiden':'';const H=$('#hint');H.hidden=!!ev||!h;if(h)set('#hint',h);
  if(imgNew){imgNew=0;for(const k of[...sprites.keys()])if(/^(land|wald)/.test(k))sprites.delete(k)}
  if(dlgTick)dlgTick()}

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

/* ---------- Blatt: Angebot ---------- */
const TY={e:['Ertrag','Jede Runde bringt mehr Geld.'],t:['Tempo','Die Runden laufen schneller.'],r:['Bauleitung','Ausbau hier wird günstiger und geht schneller.']};
const effS=(m,a,i,lv)=>{const v=nf0.format(Math.round(mgVal(m,a,i,lv)*100));return m.ty==='r'?'−'+v+' % Kosten':'+'+v+' % '+TY[m.ty][0]};
/* Einnahmen an einem Ort, wenn m dort arbeiten würde (m = null: niemand) */
const rateWith=(m,a,i)=>liveRate(a,i)/mgMult(a,i)/(einOn(a,i)?3:1)*mgMultOf(m,a,i);
const costWith=(m,a,i)=>{const o=mgOf(a,i);return cost(a,i)/(o&&o.ty==='r'?1-mgVal(o,a,i):1)*(m&&m.ty==='r'?1-mgVal(m,a,i):1)};
const timeWith=(m,a,i)=>{const o=mgOf(a,i);return buildMs(a,i)/(o&&o.ty==='r'?1-mgVal(o,a,i):1)*(m&&m.ty==='r'?1-mgVal(m,a,i):1)};
const sign=v=>(v<0?'−':'+')+eur(Math.abs(v))+'/s';
const where=k=>{const[a,i]=k.split('-').map(Number);return AREAS[a].st[i].n};
const allOwned=()=>{const L=[];S.ar.forEach((A,a)=>{if(A.o)A.lv.forEach((l,i)=>l&&L.push([a,i]))});return L};
/* Verlust am bisherigen Ort, wenn m dort weggeht */
const lossOf=(m,a,i)=>{const w=S.mgr[m.id]&&S.mgr[m.id].as;if(!w||w===a+'-'+i)return 0;const[b,j]=w.split('-').map(Number);return rateWith(null,b,j)-rateWith(m,b,j)};
/* Unterm Strich: Änderung aller Einnahmen, wenn m hierher kommt */
const netD=(m,a,i)=>rateWith(m,a,i)-rateWith(mgOf(a,i),a,i)+lossOf(m,a,i);
const isFull=(a,i)=>plan(a,i).l>=MAXLV;
const saveD=(m,a,i)=>isFull(a,i)?0:costWith(mgOf(a,i),a,i)-costWith(m,a,i);
/* Rangfolge der Orte für m: Bauleitung zuerst dort, wo noch gebaut wird und niemand verdrängt wird */
const rankSpots=m=>allOwned().filter(([a,i])=>mgOf(a,i)!==m).map(([a,i])=>({a,i,o:mgOf(a,i),d:netD(m,a,i),c:saveD(m,a,i)})).sort((x,y)=>m.ty==='r'?(isFull(x.a,x.i)-isFull(y.a,y.i))||(!!x.o-!!y.o)||y.c-x.c:y.d-x.d);
const bestSpot=m=>rankSpots(m)[0]||null;
/* Bauleitung bleibt, bis ihre Baustellen fertig sind (der Rabatt galt ja für diese) */
const busyAt=m=>{const w=m&&m.ty==='r'&&S.mgr[m.id].as;return w&&S.q.some(j=>j.a+'-'+j.i===w)?w:''};
const stuck=m=>{const w=busyAt(m);if(w)toast(m.n+' leitet noch die Baustelle bei '+where(w)+'. Danach geht es.');return!!w};
/* Steckbrief */
function brief(m,o={}){const own=S.mgr[m.id],n=o.lv||(own?own.n:1);
  return`<div class="sb2" ${ring(m)}>${face(m)}<b class="nn">${m.n}</b><span class="rr">${RAR[m.r].n}${n>1||o.up?', Stufe '+(o.up?own.n+' → '+(own.n+1):n):''}</span><strong class="ef">${o.up?effS(m,undefined,undefined,own.n)+' → '+effS(m,undefined,undefined,own.n+1):effS(m,undefined,undefined,n)}</strong><p>${TY[m.ty][1]}</p><dl><dt>Liebt</dt><dd>${TAGP[m.sp]} (dort ×1,5)</dd><dt>Beruf</dt><dd>${m.j}</dd><dt>Eigenheit</dt><dd>${m.f}</dd></dl>${o.x||''}</div>`}
function openStation(i){
  const a=S.area,st=AREAS[a].st[i],l=S.ar[a].lv[i],p=plan(a,i),m=l?mgOf(a,i):null,O=m&&S.mgr[m.id];
  if(!canBuy(a,i))return toast('Eröffne zuerst: '+AREAS[a].st[i-1].n);
  const w=p.l<MAXLV?whatsNew(a,i,p.l+1):null,ch=S.ar[a].ch[i];
  openDlg(`<div class="shd">${pimg(bName(a,i,Math.max(1,l)),'bi')}<div><h3 id="dlgT">${st.n}</h3><p class="sub">${l?'Stufe '+l+' von '+MAXLV+', ':''}${TAG[st.t]}</p></div></div>
   ${ch?`<div class="tags">${[...ch].map(c=>`<span>${CH[c].n}</span>`).join('')}</div>`:''}
   ${l?`<div class="blk"><dl class="kv"><dt>Verdient gerade</dt><dd id="dR"></dd><dt>Davon Wetter und Tageszeit</dt><dd id="dE"></dd></dl><details class="more"><summary>Rechnung ansehen</summary><dl class="kv"><dt>Grundertrag</dt><dd>${eur(rawRate(a,i,l,ch))}/s</dd>${m&&m.ty!=='r'?`<dt>${m.n}</dt><dd>×${nf2.format(mgMult(a,i))}</dd>`:''}<dt>Ruf im Gebiet</dt><dd>×${nf2.format(areaF(a))}</dd><dt>Sterne, Forschung, Stammgäste</dt><dd>×${nf2.format(globF())}</dd><dt>Schub, Einsatz, Hochsaison</dt><dd id="dS"></dd></dl></details></div>
   <button class="op" id="dM" ${m?ring(m):''}>${m?face(m):'<span class="fc no">?</span>'}<span class="t"><b>${m?m.n:'Noch niemand eingeteilt'}</b><span>${m?effS(m,a,i)+(likes(m,a,i)?', Lieblingsort':''):'Eine Person bringt hier deutlich mehr'}</span></span><i class="go"></i></button>${m?'<button class="ib w" id="dA"></button>':''}`:''}
   ${w?`<div class="blk nx"><p><b>Als Nächstes:</b> ${w.t}</p><p><em>${w.ty==='stage'?'ab ':''}+${eur(gainOf(a,i,w.ty==='stage'?pairOf(Math.floor((p.l+1)/STEP))[1]:''))}/s</em>, Bauzeit ${ms(buildMs(a,i))}</p></div>`:''}<button class="ib w acc" id="dB"></button>`,()=>{
    if(l)$('#dM').onclick=()=>pickMg(a,i);
    if(m)$('#dA').onclick=()=>{const n=Date.now();if((O.c||0)>n)return toast('Pause noch '+ms(O.c-n));O.e=n+EIN;O.c=n+EINP;save();closeDlg();camT=POS[i][0]-VW/2;float(POS[i][0],POS[i][1]-96,m.n+' legt los, ×3','#ffb703',1)};
    $('#dB').onclick=()=>{if(p.l>=MAXLV)return closeDlg();if(order(a,i))closeDlg()};
    dlgTick=()=>{const n=Date.now();if(S.ar[a].lv[i]!==l||plan(a,i).l!==p.l)return openStation(i);if(l){$('#dE').textContent='×'+nf2.format(envMult(a,i));$('#dS').textContent='×'+nf2.format(boostF()*hsF(a)*(einOn(a,i)?3:1));$('#dR').textContent=eur(liveRate(a,i))+'/s'}const b=$('#dB'),c=p.l<MAXLV?cost(a,i):0;b.textContent=p.l>=MAXLV?'Fertig':(p.l===0?'Eröffnen für ':w.ty==='stage'?'Entscheiden, ':'Bauen für ')+eurP(c);b.classList.toggle('no',p.l<MAXLV&&(S.cash<c||free()<1));if(m)$('#dA').textContent=(O.e||0)>n?'Einsatz läuft, '+ms(O.e-n):(O.c||0)>n?'Nächster Einsatz in '+ms(O.c-n):'Einsatz: 20 s dreifach verdienen'};dlgTick()})}
/* Kurzer Unterschied, wenn m an diesen Ort geht */
function deltaT(m,a,i){const o=mgOf(a,i);if(o===m)return'arbeitet hier';const d=netD(m,a,i),L=[],br=m.ty==='r'||o&&o.ty==='r';if(Math.abs(d)>1e-6)L.push(`<i class="${d<0?'dn':'up'}">${sign(d)}</i>`);
  if(br){if(isFull(a,i))L.push('voll ausgebaut');else{const c=costWith(m,a,i)/costWith(o,a,i)-1;if(Math.abs(c)>.001)L.push(`<i class="${c>0?'dn':'up'}">Ausbau ${c>0?'+':'−'}${nf0.format(Math.abs(c)*100)} %</i>`)}}return L.join('<br>')||'kein Unterschied'}
function pickMg(a,i){
  const k=a+'-'+i,o=mgOf(a,i),own=MG.filter(m=>S.mgr[m.id]).sort((x,y)=>(y===o)-(x===o)||netD(y,a,i)-netD(x,a,i)||mgVal(y)-mgVal(x));
  openDlg(`<h3 id="dlgT">Wer arbeitet hier?</h3><p class="sub">${AREAS[a].st[i].n}, ${TAG[AREAS[a].st[i].t]}. Grün heißt: Unterm Strich verdienst du mehr als jetzt.</p>${own.length?own.map(m=>{const s=S.mgr[m.id];return`<button class="op${m===o?' on':''}" data-m="${m.id}" ${ring(m)}>${face(m)}<span class="t"><b>${m===o?'✓ ':''}${m.n}</b><span>${effS(m,a,i)}${likes(m,a,i)?', Lieblingsort':''}${s.as&&m!==o?'<br>jetzt bei '+where(s.as):''}</span></span><span class="r">${m===o?'':deltaT(m,a,i)}</span></button>`}).join(''):'<div class="blk"><p>Noch niemand im Team. Alle 8 fertigen Baustellen kommt eine Bewerbung, du öffnest sie unter „Team“.</p></div>'}${o?'<button class="ib w" id="mN">Niemand</button>':''}`,bx=>{
    bx.querySelectorAll('[data-m]').forEach(b=>b.onclick=()=>{const m=mgById[b.dataset.m];if(m===o)return openPerson(m);place(m,a,i,()=>pickMg(a,i))});const n=$('#mN');if(n)n.onclick=()=>{if(stuck(o))return;S.mgr[o.id].as='';S.mgr[o.id].e=0;ui();save();closeDlg()}})}
/* Einsetzen; ist der Ort besetzt, erst beide Steckbriefe nebeneinander zeigen */
function place(m,a,i,back){
  const o=mgOf(a,i),k=a+'-'+i,s=S.mgr[m.id],go=()=>{assign(m.id,k);closeDlg();toast(m.n+' arbeitet jetzt bei '+where(k))};if(o===m)return go();if(stuck(m)||o&&stuck(o))return;
  if(!o){const d=netD(m,a,i);if(d>=0||m.ty==='r'&&!s.as)return go();return openDlg(`<h3 id="dlgT">${m.n} umsetzen?</h3><p class="sub">${m.n} arbeitet bei ${where(s.as)} und bringt dort mehr.</p><div class="blk"><dl class="kv"><dt>${AREAS[a].st[i].n}</dt><dd class="up">${sign(rateWith(m,a,i)-rateWith(null,a,i))}</dd><dt>${where(s.as)}</dt><dd class="dn">${sign(lossOf(m,a,i))}</dd><dt class="s">Unterm Strich</dt><dd class="s dn">${sign(d)}</dd></dl></div><div class="two2"><button class="ib" id="vN">Doch nicht</button><button class="ib" id="vJ">Trotzdem umsetzen</button></div>`,()=>{$('#vJ').onclick=go;$('#vN').onclick=()=>back?back():closeDlg()})}
  const row=(t,x,y,f,up)=>{const d=y-x,bt=Math.abs(d)<1e-9?'':(d>0)===up?'up':'dn';return`<dt>${t}</dt><dd>${f(x)}</dd><dd class="${bt}">${f(y)}</dd>`};const v=lossOf(m,a,i),net=netD(m,a,i),loss=`<p class="sub hp">${s.as?m.n+' verlässt dafür '+where(s.as)+(v<0?' ('+sign(v)+')':'')+'. ':''}Unterm Strich: <b class="${net<0?'dn':'up'}">${Math.abs(net)<1e-6?'gleich viel':sign(net)}</b></p>`;
  openDlg(`<h3 id="dlgT">Wer ist hier besser?</h3><p class="sub">${AREAS[a].st[i].n}, ${TAG[AREAS[a].st[i].t]}</p><div class="vs"><div><span class="lab">Arbeitet hier</span>${brief(o)}</div><div><span class="lab nw2">Neu</span>${brief(m)}</div></div><div class="blk"><dl class="kv3"><dt></dt><dd>${o.n}</dd><dd>${m.n}</dd>${row('Wirkung hier',mgVal(o,a,i),mgVal(m,a,i),v=>nf0.format(v*100)+' %',true)}${row('Einnahmen',rateWith(o,a,i),rateWith(m,a,i),v=>eur(v)+'/s',true)}${plan(a,i).l<MAXLV?row('Nächster Ausbau',costWith(o,a,i),costWith(m,a,i),eurP,false)+row('Bauzeit',timeWith(o,a,i),timeWith(m,a,i),ms,false):''}</dl></div>${loss}<div class="two2"><button class="ib" id="vN">${o.n} behalten</button><button class="ib acc" id="vJ">${m.n} einsetzen</button></div>`,()=>{$('#vJ').onclick=go;$('#vN').onclick=()=>back?back():closeDlg()})}
function assign(id,k){for(const x in S.mgr)if(S.mgr[x].as===k&&x!==id){S.mgr[x].as='';S.mgr[x].e=0}if(S.mgr[id].as!==k)S.mgr[id].e=0;S.mgr[id].as=k;ui();save();teamAgain()}
const teamAgain=()=>{const e=$('#shTeam');if(!e.hidden){const y=e.scrollTop;RENDER.shTeam();e.scrollTop=y}};
/* Person: Steckbrief und alle Orte mit dem, was sie dort ändert */
function openPerson(m,neu){const o=S.mgr[m.id],cur=o.as?[{a:+o.as[0],i:+o.as[2]}]:[],L=cur.concat(rankSpots(m));
  openDlg(`${neu?`<h3 id="dlgT">${neu===2?m.n+' wird stärker':m.n+' ist im Team'}</h3>`:`<h3 id="dlgT">Steckbrief</h3>`}<div class="solo">${brief(m)}</div><p class="sec">${o.as?'Arbeitet bei '+where(o.as)+'. Woanders einsetzen:':'Wo soll '+m.n+' anfangen?'}</p>${L.map((x,n)=>{const c=mgOf(x.a,x.i);return`<button class="op${c===m?' on':''}" data-n="${n}">${pimg(bName(x.a,x.i,S.ar[x.a].lv[x.i]),'bi')}<span class="t"><b>${c===m?'✓ ':''}${AREAS[x.a].st[x.i].n}</b><span>${likes(m,x.a,x.i)?'<u>Lieblingsort</u> ':''}${x.a!==S.area?AREAS[x.a].name:''}</span>${c&&c!==m?`<span class="rp" ${ring(c)}>${face(c,'xs')} ersetzt ${c.n}</span>`:''}</span><span class="r">${deltaT(m,x.a,x.i)}</span></button>`}).join('')}`,bx=>bx.querySelectorAll('[data-n]').forEach(b=>{const x=L[+b.dataset.n];b.onclick=()=>mgOf(x.a,x.i)===m?closeDlg():place(m,x.a,x.i,()=>openPerson(m))}))}
/* Bewerbung: zwei Leute, einer wird eingestellt */
function drawPair(){const L=[];S.pulls++;const good=S.pulls%10===0;for(let n=0;n<2;n++){let k=0;if(good&&n===0)k=Math.random()<.17?3:2;else{let r=Math.random();while(k<3&&(r-=RAR[k].p)>=0)k++}let P=MG.filter(m=>m.r===k&&!L.includes(m.id));if(!P.length)P=MG.filter(m=>m.r<k&&!L.includes(m.id));L.push(pick(P).id)}return L}
function openApp(){
  if(S.pend.length!==2){if(!S.ads)return toast('Noch '+(8-S.adn)+' Baustellen bis zur nächsten Bewerbung');S.ads--;S.pend=drawPair();save();ui();teamAgain()}
  openDlg(`<h3 id="dlgT">Zwei Bewerbungen</h3><p class="sub">Eine Person kannst du einstellen. Wer schon im Team ist, wird stärker.</p><div class="vs">${S.pend.map(id=>{const m=mgById[id],o=S.mgr[id],b=bestSpot(m);let x='';if(b){x=`<div class="bs"><span>${o&&o.as?'Arbeitet bei '+where(o.as):'Bester Platz: '+AREAS[b.a].st[b.i].n}</span>${o&&o.as?'':`<b>${deltaT(m,b.a,b.i)}</b>${b.o?`<span class="rp" ${ring(b.o)}>${face(b.o,'xs')} statt ${b.o.n}</span>`:''}`}</div>`}return`<div>${brief(m,{up:!!o,x})}<button class="ib w acc" data-h="${id}">${o?'Stärken':'Einstellen'}</button></div>`}).join('')}</div>`,bx=>bx.querySelectorAll('[data-h]').forEach(b=>b.onclick=()=>{const id=b.dataset.h,o=S.mgr[id];S.pend=[];if(o)o.n=Math.min(99,o.n+1);else S.mgr[id]={n:1,as:'',e:0,c:0};haptic(20);save();ui();teamAgain();openPerson(mgById[id],o?2:1)}))}

/* ---------- Blatt: Einnahmen, Wetter, Gebiete, Saison ---------- */
$('#kInc').onclick=()=>openDlg(`<h3 id="dlgT">Einnahmen</h3><p class="sub">Was gerade wie viel bringt</p><div class="blk"><dl class="kv" id="iL"></dl></div><div class="blk"><dl class="kv"><dt>Sterne (${nf0.format(S.stars)})</dt><dd>×${nf2.format(starF())}</dd><dt>Forschung</dt><dd>×${nf2.format(resF())}</dd><dt>Stammgäste vom Waldsee</dt><dd>×${nf2.format(1+helpV(0))}</dd><dt>Abwesend</dt><dd>${nf0.format(offRate()*100)} %, bis ${offMax()/3600} h</dd></dl></div>`,()=>{dlgTick=()=>{const L=[];S.ar.forEach((x,a)=>{if(!x.o)return;if(a===S.area)x.lv.forEach((l,i)=>l&&L.push([AREAS[a].st[i].n,liveRate(a,i)]));else L.push(['Gebiet '+AREAS[a].name,x.lv.reduce((r,l,i)=>r+(l?liveRate(a,i):0),0)])});L.sort((x,y)=>y[1]-x[1]);$('#iL').innerHTML=(L.map(r=>`<dt>${r[0]}</dt><dd>${eur(r[1])}/s</dd>`).join('')||'<dt>Eröffne die Zeltwiese, dann geht es los.</dt><dd></dd>')+`<dt class="s">Zusammen</dt><dd class="s">${eur(allLive())}/s</dd>`};dlgTick()});
$('#kEnv').onclick=()=>openDlg(`<h3 id="dlgT">Wetter und Tageszeit</h3><p class="sub" id="wS"></p><div class="blk"><dl class="kv" id="wL"></dl></div><p class="sub hp">Ein Tag dauert 5 Minuten, das Wetter wechselt alle 2½ Minuten.</p>`,()=>{dlgTick=()=>{const w=weather(),left=WLEN-(Date.now()/1000)%WLEN,q=has('profi')?2:1;$('#wS').textContent='Jetzt: '+phase()+', '+wName(w)+(S.buys<4?'':'. Danach: '+wName(wAt(wIdx()+1))+' in '+dur(left));const G={w:[],i:[],n:[]};AREAS[S.area].st.forEach((s,i)=>{if(G[s.t])G[s.t].push(i)});$('#wL').innerHTML=[['w','Sonne am Tag +'+30*q+' %, '+wName('regen')+' '+(has('wetter')?'±0 %':'−30 %')],['i',wName('regen')+' +'+40*q+' %'],['n','Abend und Nacht +'+50*q+' %']].map(([k,t])=>`<dt>${G[k].map(i=>AREAS[S.area].st[i].n).join(', ')}<br><small>${t}</small></dt><dd>×${nf2.format(envMult(S.area,G[k][0]))}</dd>`).join('')};dlgTick()});
function openAreas(){const hs=hsArea();openDlg(`<h3 id="dlgT">Gebiete</h3><p class="sub">Alle verdienen gleichzeitig. Und jedes hilft den anderen: Große Ausbauten geben einen Bonus, der überall wirkt.</p>`+AREAS.map((A,a)=>{const o=S.ar[a].o,pr=a===nextArea(),n=stagesOf(a);return`<button class="op ar${a===S.area?' on':''}" data-a="${a}"${!o&&!pr?' style="opacity:.55"':''}>${pimg('b'+a+AI[a]+(o?2:0),'bi')}<span class="t"><b>${a===S.area?'✓ ':''}${A.name}${hs===a?' <u>Hochsaison ×2</u>':''}</b><span>${o?'Ausbau '+nf0.format(areaLv(a)/(8*MAXLV)*100)+' %, '+eur(S.ar[a].lv.reduce((r,l,i)=>r+(l?liveRate(a,i):0),0))+'/s':A.sub}</span><span class="he"><i class="up">${o?HELP[a].n+': '+helpT(a,n):'Bringt '+HELP[a].d}</i>${o&&n<40?'<br>Noch '+(40-n)+' große Ausbauten möglich':''}</span></span>${o?'<i class="go"></i>':`<span class="r${S.cash>=A.cost?' ok':''}">${eurP(A.cost)}</span>`}</button>`}).join('')+(hs>=0?'<p class="sub hp">Die Hochsaison zieht alle 10 Minuten in ein anderes Gebiet und verdoppelt dort alles.</p>':''),bx=>bx.querySelectorAll('[data-a]').forEach(b=>{const a=+b.dataset.a;b.onclick=()=>{if(S.ar[a].o){if(a!==S.area){S.area=a;closeAll();goArea()}else closeDlg()}else if(a===nextArea())openArea(a);else toast('Eröffne zuerst: '+AREAS[a-1].name)}}))}
$('#bArea').onclick=openAreas;
$('#kStar').onclick=()=>{const gain=starGain(),f=n=>1+.03*n*(1+helpV(3));openDlg(`<h3 id="dlgT">Neue Saison</h3><p class="sub">Fang von vorn an und verdiene dauerhaft mehr. Jeder Stern bringt +3 % auf alle Einnahmen.</p><div class="blk"><dl class="kv"><dt>Deine Sterne</dt><dd>${nf0.format(S.stars)}, ×${nf2.format(f(S.stars))}</dd><dt>Neue Sterne jetzt</dt><dd>+${nf0.format(gain)}</dd><dt class="s">Danach</dt><dd class="s">×${nf2.format(1+.03*(S.stars+gain))}</dd></dl></div><div class="blk"><dl class="kv"><dt>Bleibt</dt><dd>Sterne, Team, Forschung</dd><dt>Beginnt neu</dt><dd>Geld, Stufen, Gebiete</dd></dl></div>${gain?'<button class="ib w acc hold" id="nS"><span>Halten: Neue Saison starten</span></button>':`<p class="sub hp">Ab 20 Mio. € Einnahmen in dieser Saison gibt es die ersten Sterne. Bisher: ${eur(S.run)}.</p>`}`,()=>{const b=$('#nS');if(b)holdBtn(b,'Eine Sekunde gedrückt halten',newSeason)})};
/* Laufende Ereignisse und ihre Folgen beenden, wenn der Spielstand wechselt */
function clearRun(){if(ev)endEv();forceW=null;blackout=0;extraG=0;shake=0}
function newSeason(){const gain=starGain();if(!gain)return;const o=S,n=freshS();for(const k of['total','mgr','ads','pend','pulls','buys','adn','fp','res','day','eco','born','evn'])n[k]=o[k];n.stars=o.stars+gain;n.seasons=o.seasons+1;for(const k in n.mgr){n.mgr[k].as='';n.mgr[k].e=0}S=n;clearRun();closeAll();goArea();save();burst(cam+VW/2,160,120,CONF,260);toast('Saison '+(S.seasons+1)+' beginnt mit '+nf0.format(S.stars)+' Sternen')}

/* ---------- Tabs: Team, Forschung, Optionen ---------- */
const RENDER={
 shTeam(){const n=MG.filter(m=>S.mgr[m.id]).length,el=$('#shTeam'),left=8-S.adn,pi=10-S.pulls%10,op=S.pend.length===2;
  el.innerHTML=`<h2>Team</h2><p class="lead">${n} von ${MG.length} Personen. Setz sie dort ein, wo sie am liebsten arbeiten.</p><div class="grp"><button class="ib w ${S.ads||op?'acc':'no'}" id="tO">${op?'Bewerbungen ansehen':S.ads?'Bewerbungen öffnen ('+S.ads+')':'Gerade bewirbt sich niemand'}</button><p style="margin-top:10px">Du wählst jedes Mal zwischen zwei Leuten. Nächste Bewerbung in ${left} ${left===1?'Baustelle':'Baustellen'}.</p><details class="more"><summary>Chancen</summary><p>Je Person 60 % gewöhnlich, 28 % selten, 10 % episch, 2 % legendär. ${pi===1?'Beim nächsten Mal ist':'Spätestens in '+pi+' Bewerbungen ist'} mindestens eine epische Person dabei.</p></details></div><div class="tg">${[...MG].reverse().map(m=>{const o=S.mgr[m.id];return`<button class="tc${o?'':' off'}" data-m="${m.id}" ${ring(m)}>${face(m)}<b>${o?m.n:'Unbekannt'}</b><span>${o?effS(m):RAR[m.r].n}</span><small>${o?(o.as?where(o.as):'frei'):'&nbsp;'}</small>${o&&o.n>1?`<em>${o.n}</em>`:''}</button>`}).join('')}</div>`;
  el.querySelectorAll('.tc').forEach(b=>{const m=mgById[b.dataset.m];b.onclick=()=>S.mgr[m.id]?openPerson(m):toast(RAR[m.r].n+', kommt mit etwas Glück über eine Bewerbung')});$('#tO').onclick=openApp},
 shRes(){const el=$('#shRes'),RH=118;const X=t=>12.5+t.x*25,Y=t=>t.y*RH+46;
  el.innerHTML=`<h2>Forschung</h2><p class="lead"><b>${nf0.format(S.fp)} ${S.fp===1?'Punkt':'Punkte'}</b> verfügbar. Jeder große Ausbau bringt einen. Entscheide dich für einen Weg, von dort geht es weiter.</p><div class="tree" style="height:${RH*6}px"><svg viewBox="0 0 100 ${RH*6}" preserveAspectRatio="none" aria-hidden="true">${TREE.map(t=>t.v.map(v=>{const p=node[v],on=has(t.k)&&has(v),op=!has(t.k)&&has(v);return`<path class="${on?'on':op?'op':''}" d="M${X(p)} ${Y(p)}C${X(p)} ${Y(p)+62} ${X(t)} ${Y(t)-62} ${X(t)} ${Y(t)}"/>`}).join('')).join('')}</svg>${TREE.map(t=>{const d=has(t.k),c=canRes(t);return`<button class="tn ${d?'done':c?S.fp>=t.c?'can':'cur':'lock'}" data-r="${t.k}" aria-label="${t.n}: ${t.e}. ${d?'Erforscht':c?(S.fp>=t.c?'Jetzt möglich, ':'Noch zu teuer, ')+t.c+' Punkte':'Gesperrt'}" style="left:${X(t)}%;top:${t.y*RH}px">${t.w?`<u>${t.w}</u>`:''}<b>${t.n}</b><span>${t.e.replace(/ (%|h)/g,'\u00a0$1')}</span><i>${d?CHK:t.c+(t.c===1?' Punkt':' Punkte')}</i></button>`}).join('')}</div>${S.res.length?'<div class="grp"><p>Lieber den anderen Weg? Du bekommst alle Punkte zurück und verteilst sie neu.</p><button class="ib w hold" id="rR" style="margin-top:10px"><span>Halten: Neu verteilen</span></button></div>':''}`;
  el.querySelectorAll('[data-r]').forEach(b=>b.onclick=()=>openNode(node[b.dataset.r]));const r=$('#rR');if(r)holdBtn(r,'Eine Sekunde gedrückt halten',()=>{const o=[S.res,S.fp];S.fp+=S.res.reduce((n,k)=>n+node[k].c,0);S.res=[];save();ui();RENDER.shRes();toastAct('Punkte sind wieder frei','Rückgängig',()=>{[S.res,S.fp]=o;save();ui();RENDER.shRes()})})},
 shSet(){const el=$('#shSet'),d=new Intl.DateTimeFormat('de-DE').format(S.born);el.innerHTML=`<h2>Optionen</h2><p class="lead">${saveOk?'Spielstand wird automatisch auf diesem Gerät gespeichert.':'Speichern klappt in diesem Browser gerade nicht. Sichere deinen Stand unten.'}</p>
  <h3 class="gh">Anzeige</h3><div class="grp"><button class="sw" role="switch" aria-checked="${!!S.eco}" id="oE"><span>Akku sparen<small>Weniger Gäste, einfaches Licht, weniger Bilder pro Sekunde</small></span><i></i></button></div>
  <h3 class="gh">Dein Platz</h3><div class="grp"><dl class="kv"><dt>Eröffnet am</dt><dd>${d}</dd><dt>Saison</dt><dd>${S.seasons+1}</dd><dt>Insgesamt verdient</dt><dd>${eur(S.total)}</dd><dt>Fertige Baustellen</dt><dd>${nf0.format(S.buys)}</dd><dt>Gemeisterte Ereignisse</dt><dd>${nf0.format(S.evn)}</dd></dl></div>
  <h3 class="gh">Datensicherung</h3><div class="grp"><p>Kopiere den Code und bewahre ihn auf, zum Beispiel in Notizen. Damit ziehst du auch auf ein anderes Gerät um.</p><label class="f" for="oT">Sicherungscode</label><textarea id="oT" maxlength="20000" spellcheck="false" autocomplete="off"></textarea><div class="two2" style="margin-top:8px"><button class="ib" id="oC">Sicherung kopieren</button><button class="ib hold" id="oI"><span>Halten: Einspielen</span></button></div></div>
  <h3 class="gh">Zurücksetzen</h3><div class="grp"><button class="ib w danger hold" id="oD"><span>Halten: Spielstand löschen</span></button><p style="margin-top:8px">Löscht alles, auch Sterne, Team und Forschung.</p></div>`;
  $('#oE').onclick=()=>{S.eco=S.eco?0:1;QL=S.eco?0:2;resize();$('#oE').setAttribute('aria-checked',!!S.eco);save()};
  $('#oC').onclick=async()=>{save();const c=btoa(JSON.stringify(S));$('#oT').value=c;try{await navigator.clipboard.writeText(c);toast('Sicherung kopiert')}catch(e){$('#oT').focus();$('#oT').select();toast('Code steht im Feld, bitte von Hand kopieren')}};
  holdBtn($('#oI'),'Code ins Feld einfügen, dann gedrückt halten',()=>{let x;try{x=JSON.parse(atob($('#oT').value.trim()))}catch(e){}if(!x||![1,2].includes(x.v)||!Array.isArray(x.ar))return toast('Das ist kein gültiger Code. Kopiere ihn vollständig.');swap(cleanS(x),'Sicherung eingespielt')});
  holdBtn($('#oD'),'Zum Löschen eine Sekunde halten',()=>swap(freshS(),'Spielstand gelöscht'))}};
function openNode(t){const f0=S.fp,d=has(t.k),c=canRes(t),nx=TREE.filter(x=>x.v.includes(t.k)),alt=TREE.filter(x=>x.k!==t.k&&canRes(x)&&t.v.some(v=>x.v.includes(v)));
  openDlg(`<h3 id="dlgT">${t.n}</h3><p class="sub">${d?'Erforscht':c?'Kostet '+t.c+', du hast '+S.fp:'Noch nicht erreichbar'}</p><div class="blk"><p class="efb">${t.e}</p><p>Dazu +10 % Einnahmen, wie bei jeder Forschung.</p></div>${nx.length?`<p class="sec">Öffnet danach</p>${nx.map(x=>`<div class="op st"><span class="t"><b>${x.n}</b><span>${x.e}</span></span></div>`).join('')}`:''}${c&&alt.length?`<p class="sec">Oder stattdessen</p>${alt.map(x=>`<button class="op" data-t="${x.k}"><span class="t"><b>${x.n}</b><span>${x.e}</span></span><span class="r">${x.c}</span></button>`).join('')}`:''}${!d&&!c?`<p class="sub hp">Erforsche zuerst: ${t.v.map(v=>node[v].n).join(' oder ')}.</p>`:''}${c?`<button class="ib w ${S.fp>=t.c?'acc':'no'}" id="nB">Erforschen</button>`:''}`,bx=>{
    dlgTick=()=>{if(S.fp!==f0)openNode(t)};bx.querySelectorAll('[data-t]').forEach(b=>b.onclick=()=>openNode(node[b.dataset.t]));const b=$('#nB');if(b)b.onclick=()=>{if(S.fp<t.c)return toast('Es fehlen noch '+(t.c-S.fp)+' Punkte. Jeder große Ausbau bringt einen.');dlgTick=null;S.fp-=t.c;S.res.push(t.k);haptic(20);save();closeDlg();ui();const e=$('#shRes'),y=e.scrollTop;RENDER.shRes();e.scrollTop=y;toast(t.n+' erforscht')}})}
function swap(n,msg){const old=S;S=n;S.last=Date.now();clearRun();closeAll();goArea();save();toastAct(msg,'Rückgängig',()=>{S=old;clearRun();closeAll();goArea();save()})}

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
 {t:'Ein Hund ist ausgebüxt',d:'Zuletzt gesehen in der Nähe der Würstchen.',pre(){dogs.push({x:cam+20,y:PY,d:1,ph:0,l:40})},a:()=>['Selbst suchen','60 %: Finderlohn '+eur(secs(70))],b:()=>['Durchsage machen','sicher +'+eur(secs(30))],A(){if(Math.random()<.6)gift(70,'Gefunden!');else toast('Er kam von allein zurück, satt und zufrieden')},B(){gift(30)}},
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
  const done=runQueue(now);if(done.length){done.forEach(showDone);drawCards();save()}
  if(ev){if(topLayer())ev.until+=dt*1000;const l=(ev.until-performance.now())/25e3;if(l<=0){const E=ev.E;endEv();E.X&&E.X()}else $('#ev .tm i').style.transform='scaleX('+l+')'}
  else if(S.buys>=4&&!topLayer()){evIn-=dt;if(evIn<=0)startEv()}
  stepCars(dt);const want=wantG();if(guests.length>want+3){const o=guests.find(q=>q.w>0&&q.st>=0);if(o)o.left=0}
  for(const o of guests)stepGuest(o,dt);guests=guests.filter(o=>!o.gone);
  for(const o of dogs){o.l-=dt;o.ph+=dt*11;if(!o.t||Math.hypot(o.t[0]-o.x,o.t[1]-o.y)<6)o.t=o.l>0?[cam+rnd(.1,.9)*VW,PY+rnd(-10,10)]:[-40,PY];const dx=o.t[0]-o.x,dy=o.t[1]-o.y,d=Math.hypot(dx,dy)||1;o.x+=dx/d*90*dt;o.y+=dy/d*90*dt;o.d=dx>0?1:-1}dogs=dogs.filter(o=>o.l>-20&&o.x>-30);
}
let lt=0,uiT=0,svT=0;
function frame(t){
  requestAnimationFrame(frame);if(document.hidden)return;const d=(t-lt)/1000;const min=camT!==null||floats.some(f=>f.big)?0:S.eco?1/21:1/40;if(d<min)return;lt=t;const dt=Math.min(.25,d);
  tick(dt);if(!openSh()){draw(dt);if(min)quality(d)}uiT+=dt;svT+=dt;if(uiT>.25){uiT=0;ui()}if(svT>8){svT=0;save()}
}
/* Zurück nach einer Pause: Baustellen fertigstellen und Einnahmen nachrechnen */
function welcome(){
  const now=Date.now(),s=Math.max(0,(now-S.last)/1000);let bonus=false;const day=new Date().toDateString();if(S.day!==day){if(S.day&&S.buys>0){S.ads++;bonus=true}S.day=day}
  const short=s<60,f=short?1:offRate()*Math.min(1,offMax()/s);let v=0;const done=runQueue(now,sec=>{v+=allBase()*sec*f},S.last);earn(v);S.last=now;save();if(done.length)drawCards();
  if(short||!(v>0)&&!done.length){if(bonus)toast('Tagesgeschenk: 1 Bewerbung');return}
  openDlg(`<h3 id="dlgT">Willkommen zurück</h3><p class="sub">Du warst ${dur(s)} weg. Dein Platz lief weiter.</p><div class="big">+${eur(v)}</div>${done.length?`<div class="blk"><p><b>Fertig geworden:</b> ${done.map(j=>AREAS[j.a].st[j.i].n).filter((x,i,l)=>l.indexOf(x)===i).join(', ')}</p></div>`:''}<p class="sub" style="margin:10px 0 0">Abwesend gibt es ${nf0.format(offRate()*100)} % der Einnahmen, höchstens für ${offMax()/3600} Stunden.${bonus?' Dazu ein Tagesgeschenk: 1 Bewerbung fürs Team.':''}</p><button class="ib w acc" data-x>Weiter geht’s</button>`)}
document.addEventListener('visibilitychange',()=>{if(document.hidden){if(ev)ev.rest=ev.until-performance.now();save()}else{lt=performance.now();if(ev&&ev.rest)ev.until=lt+Math.max(5e3,ev.rest);const o=LS.get('state');/* in einem anderen Tab weitergespielt? */if(o&&o.last>S.last){S=cleanS(o);clearRun();closeAll();goArea()}welcome();measure();if(swReg)swReg.update().catch(()=>{})}});
addEventListener('pagehide',save);
function measure(){document.documentElement.style.setProperty('--app-h',innerHeight+'px');document.documentElement.style.setProperty('--hdr',$('.top').offsetHeight+'px');shopH()}
/* Meldungen stehen über den Karten, damit sie keinen Kaufknopf verdecken */
function shopH(){document.documentElement.style.setProperty('--shop',(openSh()||!$('#dlg').hidden?0:Math.max(0,$('#shop').offsetHeight-parseFloat(getComputedStyle($('#shop')).paddingBottom)+10))+'px')}
let swReg=null;if('serviceWorker'in navigator&&location.protocol==='https:')navigator.serviceWorker.register('sw.js').then(r=>swReg=r).catch(()=>{});

S=cleanS(LS.get('state'));measure();new ResizeObserver(()=>{measure();resize();tabState()}).observe($('#scene'));resize();goArea();tabState();welcome();
requestAnimationFrame(t=>{lt=t;frame(t+50)});
