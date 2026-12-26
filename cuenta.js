/* Acordora: cuenta opcional para guardar el progreso.
   Sin cuenta la app funciona igual: el progreso vive en el
   dispositivo (localStorage) y la cuenta solo guarda una copia que se combina entre dispositivos.
   La cuenta solo aparece en la app si está activada alguna forma de entrar: google o correo.
   La key es la pública de Supabase (publishable): puede verse, porque los permisos los pone la
   base de datos (supabase/cuentas.sql). */
{
const CFG={url:'https://ftzufdwvmzffqiccytkz.supabase.co',key:'sb_publishable_HDRZ5vwahQI58uxcMXbedQ_D9OZXJjS',google:true,correo:true};
const ON=!!(CFG.url&&CFG.key&&(CFG.google||CFG.correo));
const LS=localStorage,rd=(k,d)=>{try{return JSON.parse(LS.getItem(k))||d}catch(e){return d}},wr=(k,v)=>{try{LS.setItem(k,JSON.stringify(v))}catch(e){}};
const $c=s=>document.querySelector(s);

/* ---------- Qué se guarda y cómo se combina ---------- */
const STARS=['og-lec2','og-lecE','og-lecM','og-lecP','og-lecO','og-canc','og-sacar','og-cancM','og-sacarM']; /* mejor resultado por lección o canción */
const COUNT=['og-stats','og-tocar','og-fallos'];                                     /* contadores */
const RETO=['og-reto','og-retoA'];                                                             /* reto del día: intentos de cada día (1 a 5; 6 = sin acertar), y los jugados después, desde el archivo */
const KEYS=[...STARS,...COUNT,'og-racha','og-perfil',...RETO];
const okK=k=>/^[\w:#-]{1,32}$/.test(k)&&!['__proto__','constructor','prototype'].includes(k),isO=o=>o&&typeof o==='object'&&!Array.isArray(o),num=(x,m)=>Number.isFinite(x)?Math.max(0,Math.min(m,Math.round(x))):0;
const same=(a,b)=>canon(a)===canon(b);
const canon=v=>JSON.stringify(v,(k,x)=>isO(x)?Object.keys(x).sort().reduce((o,i)=>(o[i]=x[i],o),{}):x);
const pad=n=>String(n).padStart(2,'0');
function lim(){const d=new Date();d.setHours(12,0,0,0);d.setDate(d.getDate()-90);return d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate())}
/* Deja solo datos con la forma esperada, vengan de donde vengan */
function clean(k,v){
 const o={};if(!isO(v))v={};
 if(STARS.includes(k)){for(const i in v)if(okK(i)&&Number.isFinite(v[i]))o[i]=num(v[i],3);return o}
 if(COUNT.includes(k)){for(const i in v)if(okK(i)&&isO(v[i])){o[i]={};for(const f of k==='og-fallos'?['n','e']:['ok','n','s','b'])o[i][f]=num(v[i][f],1e7)}return o}
 if(k==='og-racha'){o.g=[1,2,3,5].includes(v.g)?v.g:1;o.d={};const l=lim();if(isO(v.d))for(const i in v.d)if(/^\d{4}-\d\d-\d\d$/.test(i)&&i>=l)o.d[i]=num(v.d[i],1e4);return o}
 if(RETO.includes(k)){for(const i of Object.keys(v).filter(i=>/^\d{1,5}$/.test(i)&&v[i]>=1&&v[i]<=6).sort((a,b)=>b-a).slice(0,400))o[i]=num(v[i],6);return o}
 if([0,1,2].includes(v.lv)&&['ac','esc','oido'].includes(v.obj)&&v.done)return{lv:v.lv,obj:v.obj,done:true};
 return{};
}
/* og-stats lleva además la configuración del ejercicio, que es de cada dispositivo */
const getK=k=>clean(k,k==='og-stats'?rd(k,{}).st:rd(k,{}));
const local=()=>{const o={};for(const k of KEYS)o[k]=getK(k);return o};
function put(d){for(const k of KEYS)if(!same(getK(k),d[k]))wr(k,k==='og-stats'?Object.assign(rd(k,{}),{st:d[k]}):d[k])}
/* a = este dispositivo, b = la cuenta, z = lo último que se combinó (puede faltar) */
const three=(a,b,z,tie)=>same(a,b)?a:z!==undefined&&same(a,z)?b:z!==undefined&&same(b,z)?a:tie();
function merge(a,b,z){
 const o={};z=z||{};
 for(const k of KEYS){
  const x=clean(k,a[k]),y=clean(k,b[k]),w=z[k]?clean(k,z[k]):undefined;
  if(STARS.includes(k)){o[k]={...x};for(const i in y)o[k][i]=Math.max(x[i]||0,y[i])}
  else if(COUNT.includes(k)){o[k]={};for(const i of new Set([...Object.keys(x),...Object.keys(y)]))o[k][i]=!x[i]?y[i]:!y[i]?x[i]:three(x[i],y[i],w&&w[i],()=>x[i].n>y[i].n?x[i]:y[i])}
  else if(k==='og-racha'){const d={...x.d};for(const i in y.d)d[i]=Math.max(x.d[i]||0,y.d[i]);o[k]={g:three(x.g,y.g,w&&w.g,()=>Object.keys(y.d).length?y.g:x.g),d}}
  else if(RETO.includes(k)){o[k]={...x};for(const i in y)o[k][i]=Math.min(x[i]||6,y[i])}
  else o[k]=!y.done?x:!x.done?y:three(x,y,w,()=>y);
 }
 return o;
}

/* ---------- Conexión con Supabase (sin librerías) ---------- */
let ses=rd('og-sesion',null),state='',busy=null,seen='',nextT=0;
const meta=()=>rd('og-cuenta',{}),setMeta=m=>wr('og-cuenta',Object.assign(meta(),m));
class Err extends Error{constructor(s,m){super(m||'error '+s);this.status=s}}
async function call(path,{method='GET',body,token,headers}={}){
 const r=await fetch(CFG.url+path,{method,signal:AbortSignal.timeout?AbortSignal.timeout(15000):undefined,headers:Object.assign({apikey:CFG.key},body?{'Content-Type':'application/json'}:{},token?{Authorization:'Bearer '+token}:{},headers),body:body?JSON.stringify(body):undefined});
 const t=await r.text();let j=null;try{j=t?JSON.parse(t):null}catch(e){}
 if(!r.ok)throw new Err(r.status,j&&(j.msg||j.message||j.error_description));
 return j;
}
function setSes(j){
 if(!j||!j.access_token||!j.user)throw new Err(0,'respuesta sin sesión');
 ses={at:j.access_token,rt:j.refresh_token,exp:Date.now()+(j.expires_in||3600)*1000,uid:j.user.id,email:j.user.email||''};wr('og-sesion',ses);
}
function dropSes(){ses=null;try{LS.removeItem('og-sesion')}catch(e){}}
const lock=f=>navigator.locks?navigator.locks.request('og-cuenta',f):f();
async function token(){
 if(ses.exp-Date.now()>60000)return ses.at;
 try{setSes(await call('/auth/v1/token?grant_type=refresh_token',{method:'POST',body:{refresh_token:ses.rt}}))}
 catch(e){if(e.status>=400&&e.status<500&&e.status!==429&&e.status!==408){dropSes();state='exp'}throw e}
 return ses.at;
}

/* ---------- Sincronizar ---------- */
function sync(){
 if(!ses||!ON)return Promise.resolve();
 if(busy)return busy;
 state='sync';paint();
 busy=lock(run).then(()=>{state='ok';nextT=0},e=>{if(state!=='exp')state='off';nextT=Date.now()+60000}).finally(()=>{busy=null;paint()});
 return busy;
}
async function run(){
 ses=rd('og-sesion',null);if(!ses){state='exp';throw new Err(401)} /* otra pestaña pudo renovarla o cerrarla */
 const uid=ses.uid,at=await token();
 const rows=await call('/rest/v1/progreso?select=data&user_id=eq.'+uid,{token:at}),rem=rows[0]&&rows[0].data||null;
 if(!ses||ses.uid!==uid)return;
 let m=meta(),a=local(),z=m.base;
 if(m.uid&&m.uid!==uid){ /* el progreso de este dispositivo es de otra cuenta: se aparta, no se mezcla */
  wr('og-aparte-'+m.uid,a);a={};z=undefined;
  const own=rd('og-aparte-'+uid,null);if(own){a=own;try{LS.removeItem('og-aparte-'+uid)}catch(e){}}
  m={};
 }
 const rl=m.r||0,rr=rem&&rem.r||0;let out;
 if(rr>rl)out=merge({},rem.k||{});            /* se borró el progreso desde otro dispositivo */
 else if(rl>rr)out=merge(a,{});               /* se borró desde este */
 else out=merge(a,rem&&rem.k||{},z);
 const r=Math.max(rl,rr),changed=!same(local(),out);
 put(out);wr('og-cuenta',{uid,r,base:rem&&rr===r?merge({},rem.k||{}):undefined});seen=canon(out);
 if(changed)refresh();
 const nd={v:1,r,k:out};
 if(!rem||!same(rem,nd))await call('/rest/v1/progreso?on_conflict=user_id',{method:'POST',token:at,headers:{Prefer:'resolution=merge-duplicates,return=minimal'},body:{user_id:uid,data:nd,updated_at:new Date().toISOString()}});
 setMeta({base:out});
}
/* la app vuelve a leer el progreso guardado y se repinta */
const refresh=()=>{if(window.OG)window.OG.reload()};
const dirty=()=>ses&&canon(local())!==seen;

/* ---------- Grabaciones de «Grábate y compara» (supabase/grabaciones.sql) ----------
   El sonido va a un cubo privado (<persona>/<id>) y sus datos a la tabla «grabaciones». Qué se sube y cuándo lo decide index.html. */
const tokenDe=uid=>lock(async()=>{ses=rd('og-sesion',null);if(!ses||ses.uid!==uid)throw new Err(401,'otra cuenta');return token()});
async function nube(path,at,{method='GET',body,type}={}){
 const r=await fetch(CFG.url+'/storage/v1/object'+path,{method,signal:AbortSignal.timeout?AbortSignal.timeout(120000):undefined,headers:Object.assign({apikey:CFG.key,Authorization:'Bearer '+at},type?{'Content-Type':type}:{}),body});
 if(!r.ok){let j={};try{j=await r.json()}catch(e){}throw new Err(+j.statusCode||r.status,j.message||j.error)} /* Storage responde 400 y pone el código de verdad dentro */
 return r;
}
const GT='/rest/v1/grabaciones';
const Grab={
 uid:()=>ses?ses.uid:null,
 async list(uid){return call(GT+'?select=id,datos,lista,borrada&user_id=eq.'+uid,{token:await tokenDe(uid)})},
 async put(uid,id,datos,buf,type){
  const at=await tokenDe(uid);
  await call(GT+'?on_conflict=user_id,id',{method:'POST',token:at,headers:{Prefer:'resolution=ignore-duplicates,return=minimal'},body:{user_id:uid,id,datos}});
  try{await nube('/grabaciones/'+uid+'/'+id,at,{method:'POST',body:buf,type})}catch(e){if(e.status!==409)throw e} /* ya estaba subida */
  await call(GT+'?user_id=eq.'+uid+'&id=eq.'+id,{method:'PATCH',token:at,headers:{Prefer:'return=minimal'},body:{lista:true}});
 },
 async get(uid,id){return (await nube('/authenticated/grabaciones/'+uid+'/'+id,await tokenDe(uid))).arrayBuffer()},
 async del(uid,id){
  const at=await tokenDe(uid);
  try{await nube('/grabaciones/'+uid+'/'+id,at,{method:'DELETE'})}catch(e){if(e.status!==404)throw e}
  await call(GT+'?user_id=eq.'+uid+'&id=eq.'+id,{method:'PATCH',token:at,headers:{Prefer:'return=minimal'},body:{datos:{},borrada:true}});
 }
};
/* Antes de borrar la cuenta: fuera todos sus sonidos (la base de datos se niega si queda alguno) */
async function vaciaNube(uid,at){
 for(let i=0;i<30;i++){
  const l=await (await nube('/list/grabaciones',at,{method:'POST',type:'application/json',body:JSON.stringify({prefix:uid,limit:100})})).json();
  if(!l.length)return;
  await nube('/grabaciones',at,{method:'DELETE',type:'application/json',body:JSON.stringify({prefixes:l.map(x=>uid+'/'+x.name)})});
 }
}
/* avisa a la app cuando se entra, se sale o se borra la cuenta */
let uidV=ses&&ses.uid||null;
const avisa=gone=>{const u=ses&&ses.uid||null;if(u===uidV&&!gone)return;uidV=u;dispatchEvent(new CustomEvent('og-cuenta',{detail:{gone}}))};

/* ---------- Entrar, salir y borrar ---------- */
const b64=u=>btoa(String.fromCharCode(...u)).replace(/\+/g,'-').replace(/\//g,'_').replace(/=/g,'');
const here=()=>location.origin+location.pathname.replace(/index\.html$/,'');
async function login(){
 const v=b64(crypto.getRandomValues(new Uint8Array(48))),ch=b64(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(v))));
 wr('og-pkce',{v,h:location.hash,t:Date.now()});
 location.href=CFG.url+'/auth/v1/authorize?provider=google&redirect_to='+encodeURIComponent(here())+'&code_challenge='+ch+'&code_challenge_method=s256';
}
async function back(){
 const q=new URLSearchParams(location.search),h=new URLSearchParams(location.hash.slice(1)),p=rd('og-pkce',null);
 const code=q.get('code'),err=q.get('error')||h.get('error');
 if(!p||!(code||err))return;
 try{LS.removeItem('og-pkce')}catch(e){}
 history.replaceState(null,'',here());location.replace(p.h&&p.h!=='#cuenta'?p.h:'#inicio');
 if(code&&Date.now()-p.t<36e5)try{setSes(await call('/auth/v1/token?grant_type=pkce',{method:'POST',body:{auth_code:code,code_verifier:p.v}}));await sync()}catch(e){if(!ses)state='fail'}
 else state=err==='access_denied'?'':'fail';
 paint();refresh();open();
}
/* Con correo: llega un código de un solo uso, sin contraseña */
let mail='';
async function sendCode(m){
 try{await call('/auth/v1/otp',{method:'POST',body:{email:m,create_user:true}});mail=m;state='code'}
 catch(e){state=e.status===429||e.status>=500?'wait':'nomail'}
 paint();
}
async function useCode(c){
 try{setSes(await call('/auth/v1/verify',{method:'POST',body:{type:'email',email:mail,token:c}}));mail='';paint();refresh();await sync()}
 catch(e){if(!ses){state=e.status>=400&&e.status<500?'badcode':'nomail';paint()}}
}
async function logout(){
 if(dirty())await sync();
 const s=ses;dropSes();state='';paint();refresh();
 if(s)call('/auth/v1/logout?scope=local',{method:'POST',token:s.at}).catch(()=>{});
}
async function remove(){
 await (busy||0);
 const uid=ses.uid;
 try{await lock(async()=>{const at=await token();await vaciaNube(uid,at);await call('/rest/v1/rpc/borrar_cuenta',{method:'POST',token:at,body:{}})})}
 catch(e){state=state==='exp'?'exp':'nodel';paint();return}
 dropSes();try{LS.removeItem('og-cuenta')}catch(e){}state='gone';avisa(uid);paint();refresh();
}

/* ---------- Pantalla (en Ajustes) ---------- */
const G='<svg viewBox="0 0 18 18" width="18" height="18" aria-hidden="true"><path fill="#4285F4" d="M17.64 9.2c0-.64-.06-1.25-.16-1.84H9v3.48h4.84a4.14 4.14 0 0 1-1.8 2.72v2.26h2.92c1.7-1.57 2.68-3.88 2.68-6.62z"/><path fill="#34A853" d="M9 18c2.43 0 4.47-.8 5.96-2.18l-2.92-2.26c-.8.54-1.84.86-3.04.86-2.34 0-4.33-1.58-5.03-3.71H.96v2.33A9 9 0 0 0 9 18z"/><path fill="#FBBC05" d="M3.97 10.71a5.4 5.4 0 0 1 0-3.42V4.96H.96a9 9 0 0 0 0 8.08l3.01-2.33z"/><path fill="#EA4335" d="M9 3.58c1.32 0 2.5.45 3.44 1.35l2.58-2.59A9 9 0 0 0 .96 4.96l3.01 2.33C4.67 5.16 6.66 3.58 9 3.58z"/></svg>';
const MSG={sync:'Guardando...',ok:'Tu progreso está guardado en tu cuenta.',off:'Ahora no hay conexión con tu cuenta. Tu progreso sigue en este dispositivo y se guardará solo más tarde.',
 exp:'Tu sesión ha caducado. Vuelve a entrar para seguir guardando tu progreso.',fail:'No se ha podido entrar. Inténtalo otra vez.',gone:'Cuenta borrada. Tu progreso sigue en este dispositivo.',code:'Te hemos enviado un código por correo. Escríbelo aquí.',badcode:'El código no es correcto o ha caducado.',wait:'Ahora no podemos enviarte otro código. Entra con Google o inténtalo más tarde.',nomail:'No se ha podido conectar. Inténtalo otra vez.',nodel:'No se ha podido borrar la cuenta. Comprueba tu conexión e inténtalo otra vez.'};
let box=null,delT=0;
function paint(){
 avisa();if(!box)return;
 const f=ses?'in':mail?'code':'out';
 if(box.dataset.f!==f){
  box.dataset.f=f;clearTimeout(delT);delT=0;
  box.innerHTML='<h3>Cuenta (opcional)</h3><div class="cc">'+(ses
   ?'<p class="cu-m"></p><p class="hint cu-s" role="status"></p><div class="row"><button class="ghost" data-cu="out">Cerrar sesión</button><button class="ghost" data-cu="del">Borrar mi cuenta</button></div>'
   :mail
   ?'<form class="cu-f" data-f="code"><label for="cu-code">Código</label><div class="row"><input id="cu-code" name="c" inputmode="numeric" autocomplete="one-time-code" pattern="[0-9 ]{6,12}" required><button class="pri">Entrar</button></div></form><p class="hint cu-s" role="status"></p><button class="ghost" data-cu="other">Usar otro correo</button>'
   :'<p class="hint">Guarda tu progreso y síguelo en otro móvil u ordenador. Sin cuenta la app funciona igual.</p>'
    +(CFG.google?'<button class="cu-g" data-cu="in">'+G+'<span>Continuar con Google</span></button>':'')
    +(CFG.correo?'<form class="cu-f" data-f="mail"><label for="cu-mail">Correo electrónico</label><div class="row"><input id="cu-mail" name="m" type="email" autocomplete="email" maxlength="254" required><button>Enviar código</button></div></form>':'')
    +'<p class="hint cu-s" role="status"></p>')+'</div>';
 }
 if(ses)box.querySelector('.cu-m').textContent=ses.email;
 const s=box.querySelector('.cu-s');s.textContent=MSG[state]||'';s.hidden=!s.textContent;
}
function open(){const d=$c('#cfg');if(d&&!d.open){$c('#cfgb').click();d.scrollTop=0}}
/* ---------- Copiar y pegar el progreso (sin cuenta): para cambiar de dirección web o de dispositivo ---------- */
const PRE='AURICORDA1.'; /* no cambiar: hay códigos de progreso ya copiados con este prefijo */
const pack=()=>PRE+b64(new TextEncoder().encode(JSON.stringify(local())));
function unpack(s){
 s=s.replace(/\s+/g,'');const i=s.indexOf(PRE);if(i<0)throw new Error('sin código');
 const v=JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(s.slice(i+PRE.length).replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0))));
 if(!isO(v)||!KEYS.some(k=>isO(v[k])))throw new Error('código no válido');
 return v;
}
function startMove(){
 const d=$c('#mover');if(!d)return;
 const ic=p=>'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+p+'"/></svg>';
 d.innerHTML='<button class="cr" data-mv="copy">'+ic('M9 9h10.5v10.5H9zM15 9V4.5H4.5V15H9')+'<b>Copiar mi progreso<small>Para llevarlo a otro navegador o dispositivo</small></b></button><button class="cr" data-mv="paste">'+ic('M8 5.5H5.5v14h13v-14H16M9 3.5h6v4H9zM12 10.5v5.5M9.5 13.5 12 16l2.5-2.5')+'<b>Pegar progreso<small>Se suma a lo que ya haya aquí</small></b></button><div class="mv-b" hidden><textarea rows="4" aria-label="Código de progreso" spellcheck="false" autocapitalize="off" autocomplete="off"></textarea><button class="pri" data-mv="add">Añadir este progreso</button></div><p class="hint" role="status" hidden></p>';
 const st=document.createElement('style');
 st.textContent='#mover .hint{margin:0;padding:4px 16px 14px 54px}#mover .mv-b{padding:4px 16px 12px 54px}#mover textarea{display:block;width:100%;box-sizing:border-box;margin:0 0 8px;padding:10px;font:13px/1.4 ui-monospace,monospace;color:inherit;background:var(--bg);border:1px solid var(--line);border-radius:10px;resize:vertical;overflow-wrap:anywhere}';
 document.head.append(st);
 const bx=d.querySelector('.mv-b'),ta=d.querySelector('textarea'),add=d.querySelector('[data-mv=add]'),ms=d.querySelector('[role=status]'),say=t=>{ms.textContent=t;ms.hidden=!t};
 d.addEventListener('click',async e=>{
  const b=e.target.closest('[data-mv]');if(!b)return;const a=b.dataset.mv;
  if(a==='copy'){const c=pack();
   try{await navigator.clipboard.writeText(c);bx.hidden=true;say('Copiado. Ahora pégalo en el otro sitio.')}
   catch(_){bx.hidden=false;add.hidden=true;ta.readOnly=true;ta.value=c;ta.focus();ta.select();say('Selecciona todo el texto y cópialo.')}}
  else if(a==='paste'){bx.hidden=false;add.hidden=false;ta.readOnly=false;ta.value='';say('');ta.focus()}
  else{let v;try{v=unpack(ta.value)}catch(_){say('Ese texto no es un código de progreso. Cópialo entero e inténtalo otra vez.');return}
   put(merge(local(),v));refresh();if(ses)sync();bx.hidden=true;ta.value='';say('Progreso añadido.')}
 });
}
function start(){
 startMove();if(!ON)return;
 box=$c('#cuenta');if(!box)return;
 const st=document.createElement('style');
 st.textContent='#cuenta .cc{padding:14px 16px}#cuenta .hint{margin:0 0 10px}#cuenta .cu-m{margin:0 0 2px;font-weight:600;overflow-wrap:anywhere}#cuenta .cu-s{margin:8px 0}#cuenta .cu-g{display:flex;align-items:center;justify-content:center;gap:10px;width:100%;min-height:48px;background:#fff;color:#1f1f1f;box-shadow:inset 0 0 0 1px #747775;font:500 16px system-ui,sans-serif;letter-spacing:0;text-transform:none}#cuenta .cu-g svg,#cuenta .cu-g path{stroke:none!important}#cuenta .cu-f{margin:12px 0 0}#cuenta .cu-f label{display:block;font-size:14px;color:var(--mut);margin:0 0 4px}#cuenta .cu-f .row{flex-wrap:nowrap;margin:0}#cuenta .cu-f input{flex:1;min-width:0;min-height:48px;padding:0 12px;font:inherit;font-size:16px;color:inherit;background:var(--card);border:1px solid var(--line);border-radius:10px;box-sizing:border-box}#cuenta .cu-f button{flex:none}';
 document.head.append(st);
 box.addEventListener('click',e=>{
  const b=e.target.closest('[data-cu]');if(!b)return;const a=b.dataset.cu;
  if(a==='in'){b.disabled=true;login().catch(()=>{b.disabled=false;state='fail';paint()})}
  else if(a==='other'){mail='';state='';paint()}
  else if(a==='out'){b.disabled=true;logout()}
  else if(!delT){b.textContent='¿Seguro? Pulsa otra vez';delT=setTimeout(()=>{delT=0;b.textContent='Borrar mi cuenta'},4000)}
  else{clearTimeout(delT);delT=0;b.disabled=true;remove().finally(()=>{b.disabled=false;b.textContent='Borrar mi cuenta'})}
 });
 box.addEventListener('submit',e=>{
  e.preventDefault();const f=e.target,b=f.querySelector('button');b.disabled=true;
  (f.dataset.f==='mail'?sendCode(f.m.value.trim()):useCode(f.c.value.replace(/\D/g,''))).finally(()=>{b.disabled=false;const i=box.querySelector('#cu-code');if(i&&!ses)i.focus()});
 });
 paint();
 const hash=()=>{if(location.hash==='#cuenta')open()};
 addEventListener('hashchange',hash);hash();
 back();
 if(ses&&!rd('og-pkce',null))sync();
 /* guarda al poco de cambiar algo, al volver a la app y al salir de ella */
 setInterval(()=>{if(ses&&!busy&&Date.now()>=nextT&&document.visibilityState==='visible'&&dirty())sync()},5000);
 document.addEventListener('visibilitychange',()=>{if(ses&&!busy&&(document.visibilityState==='visible'||dirty()))sync()});
 addEventListener('online',()=>{if(ses&&!busy)sync()});
 addEventListener('storage',e=>{if(e.key==='og-sesion'){ses=rd('og-sesion',null);if(!ses)state='';paint()}});
}
window.Cuenta={grab:ON?Grab:null,merge,clean,sync,open,
 /* para ofrecerla en Inicio: está activada y no se ha entrado */
 offer:()=>ON&&!ses,
 /* "Borrar mi progreso" también vale para la copia de la cuenta */
 reset(){if(ses)wr('og-cuenta',{uid:ses.uid,r:Date.now()});else try{LS.removeItem('og-cuenta')}catch(e){}}};
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start);else start();
}
