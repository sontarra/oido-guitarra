'use strict';
/* Canciones completas con banda. index.html lo carga la primera vez que se abre una (ruta #banda/<canción>[/<guitarra>/<trozo>]).
   Cada canción está en banda/<id>/: datos.json (tablatura, trozos, consejos) y una pista mp3 por instrumento y velocidad.
   Pulsos: todo se mide en pulsos desde el principio de la canción; tb da el segundo en que cae cada pulso a la velocidad normal.
   Progreso (og-banda): "<canción>-<guitarra>-<trozo>": 1 estrella nota a nota o al 60 %, 2 al 80 % y 3 al 100 % (con la banda o con el micro a tempo). */
window.Banda=(()=>{
const A=window.OG.app,$=s=>document.querySelector(s),AT=.1; // AT: silencio al principio de cada mp3
const V=$('#v-banda'),VELS=[60,80,100],CFG='og-banda-cfg',DATOS={};
const esc=s=>String(s).replace(/[&<>"]/g,c=>'&#'+c.charCodeAt(0)+';');
let cfg={vel:100,sin:false,rep:0,vol:{},niv:{},met:true,modo:'tempo'};try{Object.assign(cfg,JSON.parse(localStorage.getItem(CFG)||'{}'))}catch(e){}
const guarda=()=>{try{localStorage.setItem(CFG,JSON.stringify(cfg))}catch(e){}};
const prog=()=>{try{return JSON.parse(localStorage.getItem('og-banda')||'{}')||{}}catch(e){return{}}};
const clave=(n,z)=>S.id+'-'+n+'-'+z;
let S=null,D=null,niv=0,zi=0,EV=[],jug=false,ab=0; // S: ficha de la canción (BANDAS en index.html), D: datos.json
const Zn=()=>D.z[zi],ini=()=>Zn()[1]*4,fin=()=>(Zn()[1]+Zn()[2])*4;
const T=b=>{const i=Math.max(0,Math.min(Math.floor(b),D.tb.length-2));return D.tb[i]+(b-i)*(D.tb[i+1]-D.tb[i])};
const inv=t=>{let a=0,z=D.tb.length-2;while(a<z){const m=(a+z+1)>>1;if(D.tb[m]<=t)a=m;else z=m-1}return a+(t-D.tb[a])/(D.tb[a+1]-D.tb[a])};
const cnk=k=>{const[r,q]=k.split(':');return A.cn(+r,q)},acEn=b=>D.ac.filter(a=>a[0]<=b+1e-6).pop()||D.ac[0];
const segs=z=>Math.round(T((z[1]+z[2])*4)-T(z[1]*4));
const IC={play:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4.5v15l13-7.5z"/></svg>',par:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 5h4.5v14H6zM13.5 5H18v14h-4.5z"/></svg>',
 ok:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>',
 mic:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.5 11.5a6.5 6.5 0 0 0 13 0M12 18v3"/></svg>',
 vol:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M6 4v5M6 14v6M12 4v9M12 18v2M18 4v2M18 11v9"/><circle cx="6" cy="11.5" r="2"/><circle cx="12" cy="15.5" r="2"/><circle cx="18" cy="8.5" r="2"/></svg>',
 v:'<svg viewBox="0 0 26 10"><path d="M1 6q2.5-6 5 0t5 0 5 0 5 0"/></svg>',b:'<svg viewBox="0 0 14 14"><path d="M1 13q9 0 9-11M6.500 5.500L10 2l3.500 3.500"/></svg>',s:'<svg viewBox="0 0 14 12"><path d="M1 11L13 1"/></svg>'};

/* ---------- Página de la canción ---------- */
function pagina(){
 const P=prog(),n=niv,cu=k=>D.z.filter((_,z)=>P[clave(k,z)]).length,orden=[...D.z.keys()].slice(1).concat(0),sg=orden.find(z=>!P[clave(n,z)]);
 V.innerHTML=`<div class="bpag"><div class="bcab"><div><h2 tabindex="-1">${esc(S.n)}</h2><p>${esc(S.x)}</p></div><canvas data-im="${S.im}" aria-hidden="true"></canvas></div>
 <h3>¿Qué quieres tocar?</h3><div class="bniv">${D.niv.map((v,i)=>`<button data-n="${i}" aria-pressed="${i===n}"><b>${v.n}</b><small>${v.t}</small><i>${cu(i)} de ${D.z.length}</i></button>`).join('')}</div>
 <h3>Apréndela por partes</h3><ol class="btro">${orden.map((z,i)=>{const e=P[clave(n,z)]||0;
  return `<li><a href="#banda/${S.id}/${n}/${z}" class="${e?'hecho':z===sg?'sig':''}"><span class="num">${e?IC.ok:i+1}</span><span class="rt"><b>${D.z[z][0]}</b><small>${segs(D.z[z])} segundos</small></span><span class="es"${e?` role="img" aria-label="${e} de 3 estrellas"`:''}>${e?A.starTxt(e):z===sg?(sg===orden[0]?'Empieza aquí':'Sigue aquí'):''}</span></a></li>`}).join('')}</ol>
 <p class="bcred">Batería: <a href="https://github.com/sfzinstruments/WilkinsonAudio.NakedDrums" target="_blank" rel="noopener" translate="no">Naked Drums, Wilkinson Audio</a> (<a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener">CC BY 4.0</a>), mezclada por Acordora. Guitarras y bajo: Karoryfer Samples (CC0).</p></div>`;
 V.querySelectorAll('.bcred a[translate]').forEach(a=>a.translate=false);
 V.querySelectorAll('.bniv button').forEach(b=>b.onclick=()=>{niv=cfg.niv[S.id]=+b.dataset.n;guarda();pagina();V.querySelector(`.bniv [data-n="${niv}"]`).focus()});
 A.imGo();
}

/* ---------- Sonido ---------- */
let CT=null,LIM=null,G={},BUF=null,SRC=null,pos=0,tok=0,carg='',pide=null;
const mia=b=>D.niv[niv].mia.filter(m=>m[0]<=b+1e-6).pop()[1],vol=p=>(cfg.vol[S.id]||{})[p]??1;
function salida(){
 A.ac();CT=A.ctx();
 if(!LIM){LIM=CT.createDynamicsCompressor();LIM.threshold.value=-3;LIM.knee.value=0;LIM.ratio.value=20;LIM.attack.value=.002;LIM.release.value=.1;LIM.connect(CT.destination)}
 for(const[p,,pan]of D.pistas)if(!G[p]){const g=G[p]=CT.createGain();g.gain.value=0;if(pan&&CT.createStereoPanner){const w=CT.createStereoPanner();w.pan.value=pan;g.connect(w).connect(LIM)}else g.connect(LIM)}
 mezcla(true);
}
let mzK='';
function mezcla(ya){
 if(!CT||!S)return;const m=cfg.sin?mia(pos):'',k=m+JSON.stringify(cfg.vol[S.id]||0)+A.vol();if(k===mzK&&!ya)return;mzK=k;
 for(const[p]of D.pistas)if(G[p])G[p].gain.setTargetAtTime(p===m?0:vol(p)**2*1.25*A.vol()/70,CT.currentTime,.015);
}
/* Baja y prepara las pistas de una velocidad. Solo se guarda una en memoria: cada una ocupa unos 100 MB ya descomprimida */
function carga(v){
 const k=S.id+v;if(BUF&&BUF.k===k)return Promise.resolve(BUF);if(pide&&pide.k===k)return pide.p;
 if(pide)pide.c.abort();BUF=null;const c=new AbortController(),n=D.pistas.length,hay=new Array(n).fill(0),tot=new Array(n).fill(0),O=window.OfflineAudioContext||window.webkitOfflineAudioContext;
 const yo=pide={k,c},dir='banda/'+S.id+'/'+D.v+'-';
 const uno=async([p],i)=>{
  const r=await fetch(dir+p+'-'+v+'.mp3',{signal:c.signal});if(!r.ok)throw new Error(r.status);tot[i]=+r.headers.get('content-length')||0;let a;
  if(r.body&&r.body.getReader){const R=r.body.getReader(),L=[];for(;;){const{done,value}=await R.read();if(done)break;L.push(value);hay[i]+=value.length;if(tot.every(x=>x)&&pide===yo){carg=Math.min(99,Math.floor(100*hay.reduce((x,y)=>x+y)/tot.reduce((x,y)=>x+y)))+' %';botones()}}
   a=await new Blob(L).arrayBuffer()}else a=await r.arrayBuffer();
  return new Promise((ok,ko)=>{let o;try{o=new O(1,1,v===60?32000:44100)}catch(e){o=new O(1,1,44100)}const q=o.decodeAudioData(a,ok,ko);if(q&&q.catch)q.catch(ko)});
 };
 carg='…';botones();
 return yo.p=Promise.all(D.pistas.map(uno)).then(b=>{if(pide!==yo)throw new Error('otra');pide=null;carg='';BUF={k,b};botones();return BUF}).catch(e=>{c.abort();if(pide===yo){pide=null;carg='';botones()}throw e});
}
function clic(t,f){const o=CT.createOscillator(),g=CT.createGain();o.frequency.value=f;g.gain.setValueAtTime(.35*A.vol()/70,t);g.gain.exponentialRampToValueAtTime(.001,t+.06);o.connect(g).connect(CT.destination);o.start(t);o.stop(t+.07);return o}
/* Metrónomo para tocar con el micro abierto: muy agudo y sin golpe al entrar, para que el micro no lo confunda con la guitarra */
function tic(t,uno){const o=CT.createOscillator(),g=CT.createGain(),v=(uno?.5:.28)*Math.min(1,A.vol()/70);o.frequency.value=uno?8600:7200;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.004);g.gain.setTargetAtTime(0,t+.012,.009);o.connect(g).connect(CT.destination);o.start(t);o.stop(t+.08);return o}
/* Lo que se repite: [primer pulso, último]. cfg.rep: 0 nada, 9 el trozo entero, 1, 2 o 4 compases desde donde se esté */
let ancla=0;
const bucle=()=>{if(!cfg.rep)return null;if(cfg.rep===9)return[ini(),fin()];const a=Math.max(ini(),Math.min(ancla,fin()-4));return[a,Math.min(fin(),a+cfg.rep*4)]};
let quiere=false;
async function toca(){
 if(SRC)return;hoja();salida();A.calla();const met=PM.on;if(!met)A.sinMic();const y=++tok;quiere=true;botones();let R;
 if(!met)try{R=await carga(cfg.vel)}catch(e){if(y===tok){quiere=false;botones();aviso('No se ha podido cargar el sonido. Comprueba la conexión y vuelve a probar.')}return}
 if(y!==tok||!jug)return;
 const B=bucle();if(pos<ini()||pos>=fin()-.05)pos=ini();if(B&&(pos<B[0]||pos>=B[1]))pos=B[0];
 pos=Math.floor(pos/4+.02)*4;const k=cfg.vel/100,dt=(T(pos+1)-T(pos))/k,a=CT.currentTime+.12,t0=a+4*dt,des=T(pos)/k,f=T(B?B[1]:fin())/k,ult=!B&&!met&&fin()>=D.tb.length-1;mezcla(true);
 const n=met?[]:R.b.map((b,i)=>{const q=CT.createBufferSource();q.buffer=b;q.connect(G[D.pistas[i][0]]);if(B){q.loop=true;q.loopStart=AT+T(B[0])/k;q.loopEnd=AT+f}q.start(t0-.02,AT+des-.02);if(!B&&!ult)q.stop(t0+f-des+.12);return q});
 for(let i=0;i<4;i++)n.push(met?tic(a+i*dt,!i):clic(a+i*dt,i?900:1350));
 SRC={n,B,k,t0,des,dt,i:B?T(B[0])/k:0,f,fin:ult?1.6:met?.5:.1,p0:pos,v:0,met};quiere=false;libre=0;if(met)PM.empieza();botones();
}
function para(){tok++;quiere=false;if(SRC){for(const q of SRC.n)try{q.stop()}catch(e){}if(SRC.met)PM.acabada();SRC=null}botones()}
function re(){if(SRC||quiere){para();toca()}else pinta(true)}
function ahora(){
 if(!SRC)return pos;const s=SRC;let t=s.des+Math.max(0,CT.currentTime-s.t0-(CT.outputLatency||0));
 if(s.B){if(t>=s.f){s.v=1+Math.floor((t-s.f)/(s.f-s.i));t=s.i+(t-s.i)%(s.f-s.i)}}
 else if(t>=s.f+s.fin){const todo=s.p0<=ini();para();pos=ini();if(todo)final();return pos}
 return Math.min(inv(t*s.k),(s.B?s.B[1]:fin())-.001);
}

/* ---------- Tablatura ---------- */
let ROW=[],EL=[],per=1,filaV=-1,libre=0,acV='';
const px=f=>`--f:${f.toFixed(4)}`;
/* Se escribe como en las tablaturas de siempre: ligados con arco y H o P, bend con flecha y «full», slide con raya, vibrato con onda y las figuras debajo */
const ONDA='<svg aria-hidden="true"><path d="M1 4'+'q2.500-6 5 0t5 0'.repeat(90)+'"/></svg>',ARCO='<svg viewBox="0 0 100 10" preserveAspectRatio="none" aria-hidden="true"><path d="M2 9Q50-5 98 9"/></svg>';
function gesto(e,i,f){
 const g=e[3],c=e[2][0][0]-1,y=`top:calc(var(--sp)*${c}`,d=x=>`--d:${x.toFixed(4)}`;
 if(g==='b')return `<span class="bend" style="${px(f)};--c:${c}"><em translate="no">full</em><svg viewBox="0 0 10 7" aria-hidden="true"><path d="M1 6.500L5 1l4 5.500z"/></svg></span>`;
 if(g==='v')return `<span class="onda" style="${px(f)};${d(Math.min(e[1]/4,1-f))}">${ONDA}</span>`;
 if(g==='s')return `<span class="desl" style="${px(f)};${y} - 7px)">${IC.s}</span>`;
 if(g==='h'||g==='p'){const a=EV[i-1],m=a?(e[0]-a[0])/4:0;return m>0&&m<=f+1e-6?`<span class="lig" style="${px(f-m)};${d(m)};${y} - 18px)">${ARCO}<em translate="no">${g.toUpperCase()}</em></span>`:''}
 return '';
}
const FIG=[4,3,2,1.5,1,.75,.5,.25],SIL={4:'<path class="ll" d="M2 7h10v5H2z"/>',2:'<path class="ll" d="M2 11h10v5H2z"/>',1:'<path d="M5 2l5 7q-5 3 0 9-7-3-4 4"/>',.5:'<path d="M3 7q5 3 8-2L6 21"/><circle class="ll" cx="4" cy="6.500" r="2"/>'};
function ritmo(b){ // figuras y silencios de un compás; las notas que no caben en una figura se escriben ligadas, con el número entre paréntesis
 const N=[],E=EV.filter(e=>e[0]>=b*4-1e-6&&e[0]<b*4+4-1e-6),F=q=>px(q/4);let h='',t=0;
 const calla=(a,z)=>{while(z-a>.2){const d=a%1?.5:a===0&&z===4?4:a%2===0&&z-a>=2?2:z-a>=1?1:.5;h+=`<svg class="sil" viewBox="0 0 14 24" style="${F(a)}" aria-hidden="true">${SIL[d]}</svg>`;a+=d}};
 for(const e of E){let q=e[0]-b*4,r=Math.min(4-q,Math.round(e[1]*4)/4),lig=false;calla(t,q);
  while(r>.2){const d=FIG.find(x=>x<=r+1e-6);if(lig)h+=e[2].map(([s,f])=>`<b class="par" style="${F(q)};top:calc(var(--sp)*${s-1})" aria-hidden="true">(${f})</b>`).join('');N.push({q,d});q+=d;r-=d;lig=true}t=q}
 calla(t,4);
 for(const n of N){if(n.d<4)h+=`<i class="pl${n.d>=2?' bl2':''}" style="${F(n.q)}"></i>`;if(n.d===3||n.d===1.5||n.d===.75)h+=`<i class="pu" style="${F(n.q)}"></i>`}
 // barras: corcheas de dos en dos pulsos, y pulso a pulso si hay semicorcheas
 for(let m=0;m<4;m+=2){const M=N.filter(n=>n.d<1&&n.q>=m&&n.q<m+2),fino=M.some(n=>n.d%.5),G=[];
  for(const n of M){const g=G.at(-1),a=g&&g.at(-1);if(a&&Math.abs(a.q+a.d-n.q)<1e-6&&(!fino||Math.floor(a.q)===Math.floor(n.q)))g.push(n);else G.push([n])}
  for(const g of G){const barra=(a,z,k)=>`<i class="ba" style="${F(a)};--d:${((z-a)/4).toFixed(4)};--k:${k}"></i>`;
   if(g.length<2){h+=`<svg class="ban" viewBox="0 0 9 14" style="${F(g[0].q)}" aria-hidden="true"><path d="M1 13q7-3 5-11"/></svg>`;continue}
   h+=barra(g[0].q,g.at(-1).q,0);
   for(let i=0;i<g.length;i++)if(g[i].d===.25){if(g[i+1]&&g[i+1].d===.25){h+=barra(g[i].q,g[i+1].q,1)}else if(!(g[i-1]&&g[i-1].d===.25)){const z=i?-1:1;h+=`<i class="ba co" style="${F(g[i].q)};--k:1;${z<0?'margin-left:-8px':''}"></i>`}}}}
 return h;
}
function monta(){
 const L=D.niv[niv],w=V.clientWidth,[,b0,nb]=Zn();EV=L.ev;per=L.ac?(w<640?2:4):w<900?1:w<1500?2:3;
 const flecha=d=>d==='u'?'<path d="M9 26V3M3.500 9L9 3l5.500 6"/>':'<path d="M9 2v23M3.500 19L9 25l5.500-6"/>';let h='';
 for(let b=b0;b<b0+nb;b++){
  const j=(b-b0)%per,cl=(j?'':' pri1')+(j===per-1||b===b0+nb-1?' ult1':''),en=x=>x>=b*4-1e-6&&x<b*4+4-1e-6,F=x=>(x-b*4)/4;
  const ac=D.ac.filter((a,i)=>en(a[0])&&(b===b0&&F(a[0])===0||L.ac||!i||D.ac[i-1][2]!==a[2])).map(a=>`<span class="bac" style="${px(F(a[0]))}">${cnk(a[2])}</span>`).join('');
  let c;
  if(L.ac){const st=(L.st||EV.map(e=>[e[0],'d'])).filter(s=>en(s[0]));
   c=`<div class="bg">${[0,1,2,3].filter(q=>!st.some(s=>s[0]===b*4+q)).map(q=>`<i style="${px(q/4)}"></i>`).join('')}${st.map(s=>`<svg viewBox="0 0 18 28" data-q="${s[0]}" style="${px(F(s[0]))}" aria-hidden="true">${flecha(s[1])}</svg>`).join('')}</div>`}
  else c=`<div class="bl">${EV.map((e,i)=>en(e[0])?e[2].map(([s,f],k)=>`<b data-i="${i}" style="${px(F(e[0]))};top:calc(var(--sp)*${s-1})">${f}</b>`).join('')+gesto(e,i,F(e[0])):'').join('')}${ritmo(b)}</div>`;
  h+=`<div class="bb${L.ac?' ra':''}${cl}" data-b="${b}"><small>${b+1}</small>${ac}${c}</div>`;
 }
 const R=$('.brows');R.style.setProperty('--per',per);R.innerHTML=h+'<div class="bcu"></div>';
 EL=[];if(L.ac)(L.st||EV).forEach((e,i)=>{const x=R.querySelector(`[data-q="${e[0]}"]`);if(x)EL.push({q:e[0],f:e[0]+Math.min(.5,e[1]>=0?e[1]:.5),e:[x]})});
 else EV.forEach((e,i)=>{const x=[...R.querySelectorAll(`b[data-i="${i}"]`)];if(x.length)EL.push({q:e[0],f:e[0]+e[1],e:x,i})});
 filaV=-1;acV='';mide();pinta(true);
}
function mide(){ROW=[...V.querySelectorAll('.bb')].map(e=>({e,b:+e.dataset.b,x:e.offsetLeft,y:e.offsetTop,w:e.offsetWidth,h:e.offsetHeight}))}
function diag(k,b){ // diagrama con la digitación que enseña la canción
 const e=EV.filter(e=>e[0]<=b+1e-6).pop()||EV[0],fr=[null,null,null,null,null,null],[r,q]=k.split(':');e[2].forEach(([c,f])=>fr[6-c]=f);
 return A.dia({fr,r:+r,q,barre:null},'Diagrama de '+cnk(k));
}
function acordes(b){ // franja de acordes: el que suena y el siguiente
 const a=acEn(b),i=D.ac.indexOf(a),nx=D.ac.slice(i+1).find(x=>x[2]!==a[2]&&x[0]<fin()),k=a[2]+(nx?nx[0]:'');
 if(k!==acV){acV=k;$('.bacs .cen').innerHTML=`<div class="bah">${diag(a[2],a[0])}<div><small>Ahora</small><b>${cnk(a[2])}</b><div class="bpul" aria-hidden="true">${'<i></i>'.repeat(4)}</div></div></div>${nx?`<div class="bah lu">${diag(nx[2],nx[0])}<div><small>Después</small><b>${cnk(nx[2])}</b></div></div>`:''}`}
 const p=SRC&&CT.currentTime>=SRC.t0?Math.floor(b)%4:-1;V.querySelectorAll('.bpul i').forEach((e,j)=>e.classList.toggle('on',j===p));
}
let raf=0,cuV=null;
function pinta(ya){
 if(!jug)return;const esp=PM.espera(),b=pos=esp&&PM.paso()?PM.paso().q:ahora(),son=!!SRC;if(!jug)return;
 const cu=son?Math.ceil((SRC.t0-CT.currentTime)/SRC.dt):0,ct=cu>0?String(Math.min(4,5-cu)):'';if(ct!==cuV){cuV=ct;$('.bcta').innerHTML=ct?`<b>${ct}</b>`:''}
 if(son||ya){
  mezcla();const i=Math.floor(b/4+1e-6)-Zn()[1],r=ROW[i];
  if(r){const x0=22,xf=30,f=b/4-Math.floor(b/4+1e-6),c=$('.bcu');c.style.height=r.h+'px';c.style.transform=`translate(${(r.x+x0+(r.w-xf)*Math.max(0,f)-1.5).toFixed(1)}px,${r.y}px)`;
   const fila=Math.floor(i/per);if(fila!==filaV||ya){filaV=fila;baja(r,ya&&!son&&!esp)}}
  const B=bucle();ROW.forEach(r=>{r.e.classList.toggle('bu',!!B&&cfg.rep!==9&&r.b*4>=B[0]&&r.b*4<B[1]);r.e.classList.toggle('fue',!!B&&cfg.rep!==9&&(r.b*4<B[0]||r.b*4>=B[1]))});
  for(const x of EL){const on=esp?!!PM.paso()&&PM.es(x):b>=x.q-.02&&b<x.f-.02&&(son||x.q===b),n=PM.on&&!esp?PM.nota1(x):'',y=x.q<b-.02&&!on&&!n,s=(on?1:y?2:0)+n;if(x.s!==s){x.s=s;for(const e of x.e){e.classList.toggle('on',on);e.classList.toggle('ya',y);for(const k of['ok','mal','nada'])e.classList.toggle(k,n===k)}}}
  if(D.niv[niv].ac)acordes(b);
  V.querySelectorAll('.bbar i').forEach((e,j)=>{const z=D.z[j+1];e.style.setProperty('--p',Math.max(0,Math.min(1,(b/4-z[1])/z[2])).toFixed(3))});
 }
}
function bucleRaf(){cancelAnimationFrame(raf);const f=()=>{if(!jug)return;raf=requestAnimationFrame(f);if(SRC)pinta()};raf=requestAnimationFrame(f)}
/* La fila que suena queda arriba, con las siguientes a la vista. Si la persona mueve la tablatura con el dedo, espera unos segundos antes de seguir */
function baja(r,quieto){
 const s=$('.bsc');if(quieto||performance.now()<libre)return;const y=r.y+$('.brows').offsetTop-8;
 if(Math.abs(s.scrollTop-y)>6)s.scrollTo({top:y,behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'});
}

/* ---------- Pantalla para tocar ---------- */
function leyenda(){
 const g=new Set(EV.filter(e=>e[0]>=ini()&&e[0]<fin()).map(e=>e[3])),L=[['h','<b translate="no">H</b>','Hammer-on: deja caer el dedo, sin púa'],['p','<b translate="no">P</b>','Pull-off: suelta el dedo tirando de la cuerda, sin púa'],['b',IC.b+'<b translate="no">full</b>','Bend: estira la cuerda hasta que suene dos trastes más arriba'],['s',IC.s,'Slide: desliza el dedo desde dos trastes antes'],['v',IC.v,'Vibrato: haz vibrar la nota']].filter(x=>g.has(x[0]));
 return !D.niv[niv].ac&&L.length?`<ul class="bley">${L.map(x=>`<li>${x[1]}<span>${x[2]}</span></li>`).join('')}</ul>`:'';
}
function jugar(){
 jug=true;EV=D.niv[niv].ev;const z=Zn(),L=D.niv[niv];pos=ancla=ini();
 V.innerHTML=`<div class="bjug"><div class="btit"><div class="cen"><div><h2 tabindex="-1">${z[0]}</h2><p>${L.n}</p></div><button class="bmic" aria-pressed="false" aria-label="Tocar con el micro">${IC.mic}<span>Con micro</span></button></div></div>
 ${L.ac?'<div class="bacs"><div class="cen"></div></div>':''}
 <div class="bsc" tabindex="0" role="region" aria-label="Tablatura"><div class="cen"><div class="bcon"><p>${(z[3][niv]||z[3][1]).replace(/\{(\d+:\w+)\}/g,(_,k)=>cnk(k))}</p>${leyenda()}</div><div class="brows"></div></div></div>
 <div class="bdk"><div class="bsh" hidden></div><div class="cen bbar">${D.z.slice(1).map((q,i)=>`<button data-z="${i+1}" class="${zi&&zi!==i+1?'no':''}" style="--n:${q[2]}" aria-label="${q[0]}" title="${q[0]}"><i></i></button>`).join('')}</div><div class="cen bpas" hidden></div>
 <div class="cen bman"><button data-m="vel" aria-expanded="false"><b></b><small>Velocidad</small></button><button data-m="rep" aria-expanded="false"><b></b><small>Repetir</small></button><button class="bplay"></button><button data-m="sin"><b></b><small>Mi guitarra</small></button><button data-m="met" hidden><b></b><small>Metrónomo</small></button><button data-m="vol" aria-expanded="false"><b>${IC.vol}</b><small>Volumen</small></button><button data-m="modo" aria-expanded="false" hidden><b>A tempo</b><small>Modo</small></button></div></div><div class="bcta" aria-hidden="true"></div></div>`;
 cuV=null;monta();botones();bucleRaf();
 $('.bplay').onclick=()=>SRC||quiere?paraT():toca();
 $('.bmic').onclick=()=>PM.on?PM.sale():PM.entra();
 V.querySelectorAll('.bman [data-m]').forEach(b=>b.onclick=()=>{const m=b.dataset.m;if(m==='sin'){cfg.sin=!cfg.sin;guarda();mezcla();botones();hoja();aviso(cfg.sin?'Ahora la guitarra que aprendes la pones tú.':'Vuelve a sonar la guitarra que aprendes.')}else if(m==='met'){cfg.met=!cfg.met;guarda();PM.tics();botones()}else hoja(hojaV===m?'':m)});
 $('.bbar').onclick=e=>{const b=e.target.closest('button');if(!b)return;const z=+b.dataset.z;if(zi)location.hash=`#banda/${S.id}/${niv}/${z}`;else{pos=ancla=D.z[z][1]*4;libre=0;if(PM.espera())PM.salta(pos);else{re();baja(ROW[Math.floor(pos/4)])}}};
 $('.brows').onclick=e=>{const b=e.target.closest('.bb');if(!b)return;hoja();pos=ancla=+b.dataset.b*4;if(PM.espera())PM.salta(pos);else re()};
 const s=$('.bsc');for(const t of['wheel','touchmove'])s.addEventListener(t,()=>{libre=performance.now()+4000},{passive:true});
 carga(cfg.vel).catch(()=>{}); // se va bajando mientras se lee el consejo
}
function paraT(){ // parar a mano: si ha repetido el trozo entero, se pregunta si ya sale
 const s=SRC,todo=s&&s.B&&s.v&&cfg.rep===9;if(s&&!s.B)pos=ahora();para();ancla=Math.floor(pos/4)*4;if(todo)final();else pinta(true);
}
function botones(){
 if(!jug)return;const p=$('.bplay'),on=!!SRC,h=on?IC.par:quiere?(carg||'…'):IC.play;if(p.h!==h){p.h=h;p.innerHTML=h;p.setAttribute('aria-label',on?'Parar':quiere?'Cargando el sonido':'Tocar')}
 const t=(m,x,a)=>{const b=$(`.bman [data-m=${m}]`),e=b.querySelector('b');if(e.textContent!==x)e.textContent=x;b.classList.toggle('act',!!a)};
 t('vel',cfg.vel+' %',cfg.vel<100);t('rep',cfg.rep?cfg.rep===9?'Todo':cfg.rep+(cfg.rep===1?' compás':' compases'):'No',cfg.rep);t('sin',cfg.sin?'Callada':'Suena',cfg.sin);$('.bman [data-m=sin]').setAttribute('aria-pressed',!cfg.sin);
 t('met',cfg.met?'Suena':'Callado',!cfg.met);$('.bman [data-m=met]').setAttribute('aria-pressed',!!cfg.met);
 for(const[m,c]of[['sin',0],['vol',0],['met',1],['modo',1]])$(`.bman [data-m=${m}]`).hidden=PM.on!==!!c;
 V.querySelectorAll('.bman [aria-expanded]').forEach(b=>b.setAttribute('aria-expanded',b.dataset.m===hojaV));
}
/* Panel que sube desde los mandos */
let hojaV='',avT=0;
function hoja(m='',html){
 if(!jug)return;clearTimeout(avT);hojaV=m;const H=$('.bsh');H.hidden=!m;if(!m){H.innerHTML='';botones();return}
 const ops=(L,v)=>`<div class="bops">${L.map(([k,t])=>`<button data-v="${k}" aria-pressed="${k===v}">${t}</button>`).join('')}</div>`;
 if(m==='vel')H.innerHTML='<h3>Velocidad</h3><p>Empieza despacio. Súbela cuando te salga sin fallos.</p>'+ops(VELS.map(v=>[v,v+' %']),cfg.vel);
 else if(m==='rep')H.innerHTML='<h3>Repetir</h3><p>Para repetir un compás difícil, púlsalo en la tablatura y elige cuántos.</p>'+ops([[0,'No'],[9,'Todo'],[1,'1 compás'],[2,'2 compases'],[4,'4 compases']],cfg.rep);
 else if(m==='vol')H.innerHTML='<h3>Volumen</h3>'+D.pistas.map(([p,n])=>`<label><span>${n}</span><input type="range" min="0" max="1.2" step=".05" value="${vol(p)}" data-p="${p}"></label>`).join('');
 else if(m==='modo')H.innerHTML='<h3>¿Cómo quieres tocar?</h3><p><b>A tempo:</b> suena el metrónomo y la línea va marcando por dónde tienes que ir.<br><b>Nota a nota:</b> sin prisa, la app espera a que toques bien cada una.</p><div class="bops"><button data-modo="tempo" aria-pressed="true">A tempo</button><button data-modo="nota" aria-pressed="false">Nota a nota</button></div>';
 else H.innerHTML=html;
 H.querySelectorAll('[data-modo]').forEach(b=>b.onclick=()=>{hoja();PM.modo(b.dataset.modo)});
 H.querySelectorAll('[data-v]').forEach(b=>b.onclick=()=>{const v=+b.dataset.v;if(m==='vel'){if(v!==cfg.vel){if(SRC)pos=ahora();cfg.vel=v;guarda();const s=SRC||quiere;para();if(s)toca();else if(!PM.on)carga(v).catch(()=>{})}}else{if(SRC)pos=ahora();if(v!==9)ancla=Math.floor(pos/4)*4;cfg.rep=v;guarda();re()}hoja()});
 H.querySelectorAll('[data-p]').forEach(i=>i.oninput=()=>{(cfg.vol[S.id]=cfg.vol[S.id]||{})[i.dataset.p]=+i.value;guarda();mezcla()});
 botones();
}
function aviso(t){hoja('av',`<p style="margin:0" role="status">${t}</p>`);avT=setTimeout(()=>{if(hojaV==='av')hoja()},4000)}
const apunta=e=>{const P=prog(),k=clave(niv,zi);if((P[k]||0)<e){P[k]=e;try{localStorage.setItem('og-banda',JSON.stringify(P))}catch(x){}}A.rAdd();A.medir('Canción terminada')};
function sigue(){const o=[...D.z.keys()].slice(1).concat(0),i=o.indexOf(zi);return o[i+1]}
function pulsa(q,f){const b=$(`.bsh [data-${q}]`);if(b)b.onclick=f}
function final(){ // al acabar un trozo con la banda
 if(PM.on)return PM.final();
 const lento=cfg.vel>60;
 hoja('fin',`<h3 role="status">¿Te ha salido?</h3><p>Si dices que sí, se apunta en tu progreso.</p><div class="bops"><button data-otra>Otra vez</button>${lento?'<button data-lento>Más despacio</button>':''}<button class="pri" data-si>Sí, me sale</button></div>`);
 pulsa('otra',()=>{pos=ini();toca()});pulsa('lento',()=>{cfg.vel=VELS[VELS.indexOf(cfg.vel)-1];guarda();pos=ini();toca()});
 pulsa('si',()=>{const e=1+VELS.indexOf(cfg.vel);apunta(e);logro(e,cfg.vel<100?'Para la siguiente estrella, tócalo un poco más rápido.':'')});
}
function logro(e,txt){
 const n=sigue(),mas=cfg.vel<100&&!PM.espera();
 hoja('fin',`<div class="es" role="img" aria-label="${e} de 3 estrellas">${A.starTxt(e)}</div><h3 role="status">${zi?'¡Trozo conseguido!':'¡Canción completa!'}</h3>${txt?`<p>${txt}</p>`:''}<div class="bops">${mas?'<button data-mas>Más rápido</button>':''}${PM.on?'<button data-ban>Tocarlo con la banda</button>':''}${n!=null?`<button class="pri" data-sig>Siguiente: ${D.z[n][0]}</button>`:'<button class="pri" data-fin>Volver a la canción</button>'}</div>`);
 pulsa('mas',()=>{cfg.vel=VELS[VELS.indexOf(cfg.vel)+1];guarda();pos=ini();toca()});pulsa('ban',()=>{PM.sale();pos=ini();toca()});
 pulsa('sig',()=>location.hash=`#banda/${S.id}/${niv}/${n}`);pulsa('fin',()=>location.hash='#banda/'+S.id);
}

/* ---------- Con el micro. «A tempo»: suena el metrónomo, la línea avanza y cada nota se marca bien, mal o sin oír.
   «Nota a nota»: la app espera a que suene cada nota o cada acorde ---------- */
const RET=.05; // lo que tarda en llegar un golpe del micro al análisis, en segundos
const PM={on:false,L:[],k:0,mal:0,msg:'',tm:0,rel:0,H:[],ok:0,mudo:0,vta:'',bien:[],son:{},tipo:'',prox:0,
 espera(){return this.on&&cfg.modo==='nota'},
 paso(){return this.L[this.k]},
 es(x){const p=this.paso();return D.niv[niv].ac?x.q>=p.q&&x.q<p.q+1:x.i===p.i},
 async entra(){
  if(SRC||quiere)para();hoja();const b0=pos,ok=await A.pideMic();if(!jug)return;if(!ok){if(ok===false)hoja('av',A.micHelp());return}
  const L=D.niv[niv],Q=[];EV.forEach((e,i)=>{if(e[0]<ini()-1e-6||e[0]>=fin()-1e-6)return;const u=e[2].length>1,a=u?acEn(e[0])[2]:'';if(L.ac&&Q.length&&Q.at(-1).a===a)return;Q.push({i,q:e[0],a,m:e[2].map(([c,f])=>A.OPEN[6-c]+f),n:e[2],g:e[3]})});
  this.L=Q;this.on=true;pos=ancla=Math.floor(b0/4)*4;this.H.length=0;this.niv=[];this.flojo=0;RU.v=0;RU.n.fill(0);$('.bmic').setAttribute('aria-pressed','true');A.calla();this.modo(cfg.modo);
 },
 modo(m){
  if(SRC||quiere)para();this.calla();cfg.modo=m;guarda();this.mal=0;this.ok=this.ini=performance.now();this.oido=false;this.msg='';this.L.forEach(p=>p.r=null);
  const esp=this.espera();$('.bman').hidden=esp;$('.bman').style.display=esp?'none':'';$('.bpas').hidden=false;botones();
  if(esp){this.k=Math.max(0,this.L.findIndex(p=>p.q>=Math.floor(pos/4)*4-1e-6));this.oye()}else{this.dibuja();$('.bplay').focus({preventScroll:true});toca()}
 },
 sale(){if(!this.on)return;const p=this.espera()&&this.paso();if(SRC||quiere)para();this.calla();this.on=false;if(p)pos=ancla=Math.floor(p.q/4)*4;if(jug){hoja();$('.bmic').setAttribute('aria-pressed','false');$('.bman').hidden=false;$('.bman').style.display='';$('.bpas').hidden=true;botones();pinta(true)}},
 calla(){clearInterval(this.tm);this.tm=0},
 salta(q){const k=this.L.findIndex(p=>p.q>=q-1e-6);if(k>=0){this.k=k;this.msg='';libre=0;this.oye()}},
 oye(){ // prepara la escucha del paso actual
  this.calla();const p=this.paso();this.dibuja();if(!p)return this.acaba();
  if(p.a)this.acorde();else this.nota();
 },
 sig(){this.ok=performance.now();this.k++;this.msg='';this.oye()},

 /* A tempo. Los tiempos van en segundos de la canción a la velocidad elegida; v es la vuelta, cuando se repite */
 empieza(){
  const s=SRC,L=this.L;this.bien=[];this.msg=this.vta='';this.v=0;this.prox=0;this.son={};this.tipo='';this.ini=performance.now();this.oido=false;this.H.length=0;
  L.forEach((p,j)=>{p.r=null;p.t=T(p.q)/s.k;const an=j?p.t-L[j-1].t:1,si=j+1<L.length?T(L[j+1].q)/s.k-p.t:1;p.an=Math.max(.1,Math.min(.25,.6*an));p.de=Math.max(.1,Math.min(.35,.6*si));p.hasta=j+1<L.length?T(L[j+1].q)/s.k:s.f});
  this.dentro=L.filter(p=>s.B?p.q>=s.B[0]-1e-6&&p.q<s.B[1]-1e-6:p.q>=s.p0-1e-6);this.tics();this.rel=setInterval(()=>this.reloj(),60);this.reloj();
 },
 acabada(){clearInterval(this.rel);this.rel=0;this.calla();this.pasadas(1/0,this.v);this.dibuja()},
 cuando(ms){const s=SRC,l=s.f-s.i;let t=s.des+CT.currentTime-s.t0-(CT.outputLatency||0)-(performance.now()-ms)/1000,v=0;if(s.B&&t>=s.f){v=1+Math.floor((t-s.f)/l);t-=v*l}return{t,v,l}},
 cerca(ms){ // notas que podrían ser la que ha sonado en ese momento, de más a menos cercana
  const{t,v,l}=this.cuando(ms-RET*1000),R=[];
  for(const p of this.dentro)for(const w of SRC.B?[-1,0,1]:[0]){const d=t-w*l-p.t,u=v+w;if(u>=0&&d>=-p.an&&d<=(p.a?Math.max(p.de,p.hasta-p.t-.25):p.de)&&!(p.r&&p.r.v===u&&p.r.e==='ok'))R.push({p,v:u,d:Math.abs(d)})}
  return R.sort((a,b)=>a.d-b.d);
 },
 pon(c,e){const r=c.p.r;if(r&&(r.v>c.v||r.v===c.v&&r.e==='ok'))return;c.p.r={v:c.v,e};if(e==='ok'){(this.bien[c.v]=this.bien[c.v]||new Set).add(c.p);this.msg=''}this.dibuja();pinta(true)},
 pasadas(t,v){for(const p of this.dentro)if(t>p.t+(p.a?Math.max(p.de,p.hasta-p.t+.9):p.de)+.35&&!(p.r&&p.r.v>=v))p.r={v,e:'nada'}},
 reloj(){
  if(!SRC||!SRC.met)return;const s=SRC,now=performance.now(),{t,v}=this.cuando(now);
  if(v!==this.v){this.pasadas(1/0,this.v);this.v=v;this.msg='';this.vta=`Vuelta ${v}: ${(this.bien[v-1]||{size:0}).size} de ${this.dentro.length}`}
  this.pasadas(t,v);this.tics();
  const p=[...this.dentro].reverse().find(p=>p.t-.2<=t)||this.dentro[0],x=p?p.a?'a':'n':'';if(x!==this.tipo){this.tipo=x;this.calla();if(x==='a')this.acorde();else if(x)this.nota()}
  this.dibuja();
 },
 tics(){ // programa el metrónomo con medio segundo de adelanto
  const s=SRC;if(!s||!s.met)return;const l=s.f-s.i,B=s.B||[s.p0,fin()],N=B[1]-B[0],n0=s.p0-B[0];
  for(;;){const i=n0+this.prox,v=Math.floor(i/N),q=B[0]+i%N,a=s.t0+T(q)/s.k-s.des+v*l;if(!s.B&&v||a>CT.currentTime+.5)return;this.prox++;if(cfg.met&&a>CT.currentTime)s.n.push(tic(a,q%4===0));if(s.n.length>40)s.n.splice(0,20)}
 },
 nota1(x){ // cómo ha salido una nota de la tablatura
  if(!this.L.length)return'';const p=D.niv[niv].ac?[...this.L].reverse().find(p=>p.q<=x.q+1e-6):this.L.find(p=>p.i===x.i),r=p&&p.r;return r&&(!SRC||r.v>=this.v)?r.e:'';
 },
 final(){
  const n=(this.bien[0]||{size:0}).size,N=this.dentro.length,ac=D.niv[niv].ac,si=n>=.75*N,e=1+VELS.indexOf(cfg.vel),g=si?sigue():null;if(si)apunta(e);
  hoja('fin',`${si?`<div class="es" role="img" aria-label="${e} de 3 estrellas">${A.starTxt(e)}</div>`:''}<h3 role="status">${ac?`${n} de ${N} acordes bien`:`${n} de ${N} notas bien`}</h3><p>${n===N?'Perfecto, no se te ha escapado nada.':si?'En la tablatura tienes marcado lo que ha fallado.':'En la tablatura tienes marcado lo que ha fallado. Con tres de cada cuatro bien, ganas estrella.'}</p><div class="bops"><button data-otra>Otra vez</button>${!si&&cfg.vel>60?'<button data-lento>Más despacio</button>':si&&cfg.vel<100?'<button data-mas>Más rápido</button>':''}${g!=null?`<button class="pri" data-sig>Siguiente: ${D.z[g][0]}</button>`:''}</div>`);
  const va=d=>()=>{cfg.vel=VELS[VELS.indexOf(cfg.vel)+d]||cfg.vel;guarda();pos=ini();toca()};
  pulsa('otra',va(0));pulsa('lento',va(-1));pulsa('mas',va(1));pulsa('sig',()=>location.hash=`#banda/${S.id}/${niv}/${g}`);
 },

 nota(){ // al sonar un golpe se guarda cómo sonaba todo justo antes y, durante dos décimas, se mira qué nota ha aparecido y si se mantiene
  const buf=new Float32Array(4096),H=this.H,esp=this.espera();let gol=0,on=null;const otra=()=>Object.assign(on,{t:performance.now(),k:0,pk:0,min:1/0,v:{}},{c:(esp?[{p:this.paso()}]:this.cerca(performance.now())).map(c=>({...c,n:0}))});
  this.tm=setInterval(()=>{
   const now=performance.now();if(esp&&!this.paso())return;if(now<this.mudo){H.length=0;gol=0;on=null;return}
   const[sr,rms]=escucha(buf),E=espectro(buf);if(rms<RU.v*RU.g*1.6)for(let i=0;i<1100;i++)RU.n[i]+=.1*(E[i]/RU.g-RU.n[i]);
   H.push([now,E]);while(H.length>1&&H[1][0]<=now-130)H.shift();
   if(rms>.0025&&(!gol||now-gol>120)&&A.golpe(buf,sr,90,5000)>.32){gol=now;if(on&&!esp&&now-on.t>90)on=null} // a tempo, el golpe siguiente manda aunque la nota de antes no se haya decidido
   this.sordo(now);if(H[0][0]>now-110||now-this.ok<(esp?150:70))return;
   if(!on){const c=crece(E,H[0][1],sr);const g=gol&&now-gol<200;if(rms<.0025||c.r<(g?.1:.12)||!(g||c.r>.22||(esp?[{p:this.paso()}]:this.cerca(now)).some(x=>'hps'.includes(x.p.g||'-'))))return;on={ref:H[0][1],r:c.r};otra()}
   const c=crece(E,on.ref,sr),x=c.R[0],mio=(m,b)=>(c.R.find(y=>y[0]===m)||[0,0])[1]>=([12,19,24].includes(Math.abs(m-x[0]))?.6:.9)*x[1]&&suya(c.D,on.ref,m,sr,b?.08:.3);
   on.min=Math.min(on.min,c.s);if(c.s>2.5*on.min&&c.r>.1){otra();on.min=c.s} // la púa roza la cuerda antes de tocarla: lo que cuenta es el sonido fuerte
   on.pk=Math.max(on.pk,c.s);if(now-on.t<60)return;
   on.k++;on.r=Math.max(on.r,c.r);const q0=on.c.length?on.c[0].p.m[0]:60,estira=on.c.length&&on.c[0].p.g==='b',claro=x[1]>(q0<48?2:3)*c.R[24][1]&&c.r>.05&&c.s>.12*on.pk;
   if(claro){for(const o of on.c){if(o.p.a)continue;const q=o.p.m[0],b=o.p.g==='b';if(mio(q,b)||b&&x[0]>q&&x[0]<=q+2&&mio(x[0],b))o.n++}on.v[x[0]]=(on.v[x[0]]||0)+1}
   const ya=on.c.find(o=>o.n>=(esp?4:3)&&o.n>=(o.p.g==='b'?.35:.5)*on.k);
   if(ya){if(this.fuerza(on.pk/RU.g)){this.oido=true;this.son[ya.p.m[0]]=now;if(esp)this.sig();else{this.ok=now;on=null;gol=0;this.pon(ya,'ok')}return}on=null;return}
   if(now-on.t>(estira?500:240)){const[m,n]=Object.entries(on.v).sort((a,b)=>b[1]-a[1])[0]||[0,0],o=on.c[0],otra1=!esp&&n<6&&on.r>.2&&on.c.find(o=>this.repe(o.p,E,on.ref,sr,now));on=null;gol=0;
    if(otra1){this.ok=now;this.pon(otra1,'ok');return}
    if(n>=6&&o&&!o.p.a&&(m-o.p.m[0])%12){this.oido=true;this.mal++;this.msg='Has tocado '+A.nm(m%12)+'. Mira la nota marcada.';if(esp)this.dibuja();else{this.msg='Has tocado '+A.nm(m%12)+' y era '+A.nm(o.p.m[0]%12);this.pon(o,'mal')}}}
  },20);
 },
 /* A tempo: la misma nota otra vez cuando aún sonaba (en un arpegio) no hace crecer el sonido. Vale si ha habido un golpe, no ha aparecido otra nota y esa sigue ahí con fuerza */
 repe(p,E,B,sr,now){if(p.a||!(now-this.son[p.m[0]]<2000))return false;const f=440*2**((p.m[0]-69)/12)*NF/sr,x=X=>[1,2,3,4,5,6].reduce((s,h)=>{const k=Math.round(h*f);return s+(k<1099?Math.max(X[k-1],X[k],X[k+1]):0)},0);if(x(E)<.5*x(B))return false;this.son[p.m[0]]=now;return true},
 /* Lo fuerte que suena esta guitarra: se aprende de las notas acertadas. Lo que llega muchísimo más flojo no se da por tocado, salvo que se repita (se ha pasado a tocar más suave) */
 fuerza(v){const N=this.niv,m=N.length>2?[...N].sort((a,b)=>a-b)[N.length>>1]:0;if(v<.06*m&&++this.flojo<2)return false;if(this.flojo>1)N.length=0;this.flojo=0;N.push(v);if(N.length>9)N.shift();return true},
 sordo(now){if(!this.oido&&!this.msg&&now-this.ini>8000){this.msg='No oigo la guitarra. Acerca el móvil a las cuerdas.';this.dibuja()}},
 acorde(){ // un rasgueo: se junta lo que suena tras el golpe y se compara con todos los acordes
  const buf=new Float32Array(4096),esp=this.espera(),c={acc:null,ult:performance.now()+(esp?350:0),fin:1/0},
   otra=t=>Object.assign(c,{t,o:esp?{p:this.paso()}:this.cerca(t).find(x=>x.p.a),fr:[],pk:0,min:1/0,acc:new Array(12).fill(0),bv:new Array(12).fill(0),nb:0});
  this.tm=setInterval(()=>{
   const now=performance.now();if(esp&&!this.paso()||now<this.mudo){c.acc=null;c.ult=now+150;c.fin=1/0;return}
   const[sr,rms]=escucha(buf),g=A.golpe(buf,sr,90,5000);
   // Se abre con cada golpe. Si lo de antes era solo la púa apoyándose en las cuerdas, el rasgueo de verdad empieza de nuevo
   if(rms>.004&&g>.35&&(c.acc?rms>2.5*c.min&&rms>.5*c.pk:now>c.ult||rms>2.5*c.fin)){otra(now);if(!c.o)c.acc=null} // a tempo, un golpe lejos de cualquier acorde no cuenta
   this.sordo(now);if(!c.acc)return;c.pk=Math.max(c.pk,rms);c.min=Math.min(c.min,rms);if(now-c.t<190)return;
   const ch=A.croma();ch.c.forEach((v,i)=>c.acc[i]+=v);c.fr.push(ch.c);if(ch.b!=null){c.bv[ch.b]++;c.nb++}
   const dt=now-c.t;if(dt<420)return;const r=rms>.12*c.pk?oido(c,c.o.p):{ok:false};
   if(r.ok){c.acc=null;c.fin=1/0;this.oido=true;if(esp)this.sig();else{c.ult=now;this.pon(c.o,'ok')}return}
   if(dt>1150){c.acc=null;c.ult=now+250;c.fin=rms;if(!esp){if(r.h){this.oido=true;this.msg='He oído '+r.h+' y era '+cnk(c.o.p.a);this.pon(c.o,'mal')}return}if(r.h){this.oido=true;this.mal++;this.msg='He oído '+r.h+'. Prueba otra vez.'}else this.msg='No lo he oído claro. Rasguea otra vez y deja que suene.';this.dibuja()}
  },40);
 },
 dibuja(){
  if(!jug||!this.on)return;if(!this.espera())return this.dibujaT();const p=this.paso(),P=$('.bpas'),n=this.L.length;
  if(p){const ac=!!p.a,d=ac?'Rasguea '+cnk(p.a):`${p.n[0][0]}ª cuerda, ${p.n[0][1]?'traste '+p.n[0][1]:'al aire'}`;
   P.innerHTML=`<p><b>${d}</b><small role="status">${this.msg||(ac?'Acorde ':'Nota ')+(this.k+1)+' de '+n}</small></p><button data-o>Oír</button><button data-s>Saltar</button><button data-x>A tempo</button>`;
   P.querySelector('[data-o]').onclick=()=>this.suena();P.querySelector('[data-s]').onclick=()=>this.sig();P.querySelector('[data-x]').onclick=()=>this.modo('tempo')}
  pinta(true);
 },
 dibujaT(){ // marcador de «A tempo»
  const P=$('.bpas'),n=(this.bien[this.v]||{size:0}).size,ac=D.niv[niv].ac,h=!this.rel&&!this.bien.length?'<p><b>Toca con el metrónomo</b><small>Sigue la línea de la tablatura</small></p>':`<p><b>${ac?`${n} acordes bien`:`${n} notas bien`}</b><small>${this.msg||this.vta||'Sigue la línea y el metrónomo'}</small></p>`;if(P.h!==h||!P.firstChild){P.h=h;P.innerHTML=h}
 },
 suena(){const p=this.paso();if(!p)return;A.ac();const t=A.ctx().currentTime+.05;[...p.m].sort((a,b)=>a-b).forEach((m,i)=>A.note(m,t+i*.022,p.a?.55:1.1,1.4));this.mudo=performance.now()+1500},
 acaba(){$('.bpas').innerHTML=`<p><b>${this.L.length} de ${this.L.length}</b></p>`;apunta(1);logro(1,'Ya sabes dónde va cada nota. Ahora, a tiempo.')}
};
/* Una eléctrica desenchufada llega al micro diez veces más floja que una acústica. Se mide el ruido de la habitación y se amplía lo que se oye
   hasta que el ruido quede justo por debajo del umbral, así que cuanto más silencio hay, más flojo se puede tocar. */
const RU={v:0,g:1,n:new Float32Array(1100)}; // v: nivel del ruido, g: ampliación, n: espectro del ruido
function escucha(b){ // lee el micro ya ampliado: [frecuencia de muestreo, volumen de los últimos 40 ms]
 const sr=A.leeTono(b);let l=b[0],l2=0,e=0;const a=1-Math.exp(-2*Math.PI*150/sr);
 for(let i=0;i<4096;i++){l+=a*(b[i]-l);const x=b[i]-l;l2+=a*(x-l2);b[i]=x-l2;if(i>=2048)e+=b[i]*b[i]} // fuera el zumbido y los golpes graves
 e=Math.sqrt(e/2048);if(e>1e-6){RU.v=RU.v?Math.min(RU.v*1.0006,e):e;RU.g=.0025/Math.max(.00015,Math.min(.0025,RU.v*1.8))}
 for(let i=0;i<4096;i++)b[i]*=RU.g;return[sr,e*RU.g];
}
/* Detector de una nota con las demás cuerdas sonando, como en un arpegio. Se compara el espectro de ahora con el de hace un momento: lo que ha crecido
   es la nota nueva, y se busca qué nota explica mejor ese aumento por sus armónicos (el micro del móvil apenas capta los graves). */
const NF=8192,FR=new Float64Array(NF),FI=new Float64Array(NF),HAN=Float64Array.from({length:4096},(_,i)=>.5-.5*Math.cos(2*Math.PI*i/4096));
function espectro(b){for(let i=0;i<4096;i++)FR[i]=b[i]*HAN[i];FR.fill(0,4096);FI.fill(0);A.fft(FR,FI,false);const m=new Float32Array(1100);for(let k=2;k<1100;k++)m[k]=Math.hypot(FR[k],FI[k]);return m}
function crece(a,b,sr){ // cuánto ha crecido el sonido y las notas que lo explican, de mejor a peor
 const D=new Float32Array(1100);let sube=0,antes=0;for(let k=13;k<1100;k++){const n=RU.n[k]*RU.g;D[k]=Math.max(0,a[k]-1.15*Math.max(b[k-1],b[k],b[k+1]||0,1.6*n));sube+=D[k];antes+=Math.max(0,b[k]-n)}
 const R=[];for(let m=38;m<=86;m++){const f=440*2**((m-69)/12);let s=0,w=0;for(let h=1;h<=7;h++){const x=f*h*NF/sr;if(x>1096)break;const k=Math.round(x),v=Math.max(D[k-1],D[k],D[k+1]),p=1/Math.sqrt(h);s+=p*Math.sqrt(v);w+=p}R.push([m,s/Math.sqrt(w)])}
 return{r:sube/(antes+.6),s:sube,D,R:R.sort((x,y)=>y[1]-x[1])};
}
/* ¿Lo que ha aparecido es de verdad esa nota? Casi todo tiene que caer en sus armónicos, y no puede ser la misma nota una octava o una doceava arriba o abajo.
   En un arpegio, las cuerdas que ya sonaban tapan parte de los armónicos (B es el sonido de antes): uno tapado no cuenta como que falta,
   y un vaivén pequeño de algo que ya sonaba no cuenta como nota nueva. */
function suya(D,B,m,sr,min){
 const f=440*2**((m-69)/12)*NF/sr,a=(x,X=D)=>{const k=Math.round(x*f);return k<1099?Math.max(X[k-1],X[k],X[k+1]):0};
 const hay=(...H)=>H.reduce((s,h)=>s+a(h)+.4*a(h,B),0),otras=(...H)=>H.reduce((s,h)=>s+Math.max(0,a(h)-a(h,B)),0);let dentro=0,todo=0;
 for(let k=13;k<1100;k++){const h=k/f,d=Math.abs(h-Math.round(h))*f;todo+=D[k];if(h>.5&&d<=3.2)dentro+=D[k]}
 const par=a(2)+a(4)+a(6),total=par+a(1)+a(3)+a(5),ter=a(3)+a(6);
 return dentro>min*todo&&hay(1,3,5)>.15*par&&hay(1,2,4,5)>.2*ter&&otras(.5,1.5,2.5)<.07*total&&otras(1/3,2/3,4/3,5/3)<.2*total;
}
/* ¿Suena el acorde pedido? Compite con todos. Vale el mismo acorde sin las notas de adorno (Do en vez de Doadd9), y en los de quinta, cualquiera con esa tónica */
function oido(c,p){
 const e={r:+p.a.split(':')[0],q:p.a.split(':')[1]};if(c.acc.reduce((a,b)=>a+b,0)<=1e-6)return{ok:false};
 const bm=Math.max(...c.bv),bass=c.nb&&bm>=.4*c.nb?c.bv.indexOf(bm):null,all=A.ALL7.some(x=>x.r===e.r&&x.q===e.q)?A.ALL7:A.ALL7.concat(e),r=A.rank(c.acc,all,bass);
 if(!A.esAcorde(c.acc,r[0].s,c.fr)||r[0].s-A.nota1(c.acc)<(e.q==='5'?.06:.13))return{ok:false};
 const men=q=>q==='min'||q==='m7',ig=x=>x.r===e.r&&(e.q==='5'||men(x.q)===men(e.q)),s=Math.max(...r.filter(x=>ig(x.c)).map(x=>x.s));
 return s>=r[0].s-.05?{ok:true}:{ok:false,h:A.cn(r[0].c.r,r[0].c.q)};
}

/* ---------- Entrada y salida ---------- */
function suelta(){para();PM.sale();jug=false;cancelAnimationFrame(raf);clearTimeout(avT);hojaV=''}
async function abre(f,n,z){
 const y=++ab;suelta();
 if(!S||S.id!==f.id){if(pide){pide.c.abort();pide=null}BUF=null;for(const p in G)G[p].disconnect();G={};S=f;D=DATOS[f.id]||null}
 if(!D){V.innerHTML='<p class="bcar" role="status">Cargando…</p>';
  try{const r=await fetch('banda/'+f.id+'/datos.json');if(!r.ok)throw 0;DATOS[f.id]=await r.json()}catch(e){if(y===ab)V.innerHTML='<p class="bcar">No se ha podido cargar la canción. Comprueba la conexión y vuelve a probar.</p>';return}
  if(y!==ab)return;D=DATOS[f.id]}
 if(n!=null&&D.niv[n]&&D.z[z]){niv=+n;zi=+z;cfg.niv[S.id]=niv;guarda();A.medir('Canción abierta');jugar()}
 else if(n!=null)location.replace('#banda/'+S.id);
 else{niv=D.niv[cfg.niv[S.id]]?cfg.niv[S.id]:0;pagina()}
}
function cierra(){ab++;suelta();if(pide){pide.c.abort();pide=null}BUF=null;V.innerHTML=''}
let rz=0;addEventListener('resize',()=>{clearTimeout(rz);rz=setTimeout(()=>{if(jug)monta()},120)});
addEventListener('keydown',e=>{
 if(!jug||PM.espera()||e.ctrlKey||e.metaKey||e.altKey||document.querySelector('dialog[open]'))return;
 if(e.key==='Escape'&&hojaV){hoja();return}
 if(/^(BUTTON|INPUT|A|SELECT)$/.test(e.target.tagName))return;
 if(e.key===' '){e.preventDefault();$('.bplay').click()}
 else if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();pos=ancla=Math.max(ini(),Math.min(fin()-4,(Math.floor((SRC?ahora():pos)/4)+(e.key==='ArrowRight'?1:-1))*4));libre=0;re();baja(ROW[pos/4-Zn()[1]])}
});
document.addEventListener('visibilitychange',()=>{if(document.hidden&&jug&&(SRC||quiere)){if(SRC)pos=ahora();para();pinta(true)}});
return{abre,cierra,suena:()=>!!SRC||PM.on&&!!PM.tm,relee(){if(S&&D&&!jug&&$('.bpag'))pagina()}};
})();
