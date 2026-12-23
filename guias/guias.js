/* Sonido y ejercicios de las guías. Usa las mismas grabaciones que la app (samples/gs). */
(()=>{
const RAIZ=new URL('../',document.currentScript.src),AL=[40,45,50,55,59,64],MU={},pide={};
let cx,out,vivas=[],luces=[],bot=null;
const cerca=m=>Math.max(40,Math.min(82,40+Math.round((m-40)/3)*3));
const carga=m=>{const r=cerca(m);return pide[r]||(pide[r]=fetch(new URL('samples/gs/'+r+'.mp3',RAIZ)).then(x=>{if(!x.ok)throw 0;return x.arrayBuffer()}).then(b=>new Promise((s,n)=>cx.decodeAudioData(b,s,n))).then(b=>{MU[r]=b}).catch(e=>{delete pide[r];throw e}))};
function abre(){
 if(!cx){cx=new(window.AudioContext||window.webkitAudioContext)();out=cx.createDynamicsCompressor();out.threshold.value=-10;out.ratio.value=8;out.connect(cx.destination)}
 if(cx.state!=='running')cx.resume();
}
function calla(){vivas.forEach(s=>{try{s.stop()}catch(e){}});vivas=[];luces.forEach(clearTimeout);luces=[];if(bot)bot.classList.remove('son');bot=null}
function nota(m,t,v,d){const r=cerca(m),s=cx.createBufferSource(),g=cx.createGain();s.buffer=MU[r];s.playbackRate.value=2**((m-r)/12+(r===40?.04/12:0)); // la muestra del Mi grave está 4 centésimas baja

 g.gain.setValueAtTime(v,t);if(d){g.gain.setValueAtTime(v,t+d);g.gain.linearRampToValueAtTime(0,t+d+.09)}s.connect(g).connect(out);s.start(t,.007);if(d)s.stop(t+d+.12);vivas.push(s)}
const notas=p=>[...p].map((c,i)=>c==='x'?null:AL[i]+ +c);
let turno=0;
/* lista: acordes como "x02210" o notas sueltas como números MIDI */
async function toca(lista,b,paso){
 calla();abre();const yo=++turno;
 if(b){bot=b;b.classList.add('son')}
 const L=lista.map(p=>typeof p==='number'?[p]:notas(p));
 try{await Promise.all(L.flat().filter(m=>m!=null).map(carga))}catch(e){if(yo===turno)calla();return false}
 if(yo!==turno)return true;
 const t0=cx.currentTime+.06,g=paso||1.5;
 L.forEach((ns,k)=>{let t=t0+k*g;const ult=k===L.length-1;ns.forEach(m=>{if(m==null)return;nota(m,t,ns.length>1?.3:.75,ult?0:t0+(k+1)*g-t-.03);t+=.03})});
 luces.push(setTimeout(()=>{if(b)b.classList.remove('son')},(L.length*g+.6)*1000));
 return true;
}
document.addEventListener('click',e=>{const b=e.target.closest('[data-toca]');if(!b)return;toca(b.dataset.toca.split('|').map(x=>x.length===2?+x:x),b,+b.dataset.paso||0)});
/* Ejercicios: data-qz="mm" (mayor o menor) o "prog" (qué progresión suena) */
const PAR=[['La','x02220','x02210'],['Mi','022100','022000'],['Re','xx0232','xx0231']],al=a=>a[Math.floor(Math.random()*a.length)];
const PRO=[['Sol · Do · Re · Sol','320003|x32010|xx0232|320003'],['Sol · Re · Mim · Do','320003|xx0232|022000|x32010'],['Mim · Do · Sol · Re','022000|x32010|320003|xx0232']];
document.querySelectorAll('[data-qz]').forEach(q=>{
 const mm=q.dataset.qz==='mm',ops=[...q.querySelectorAll('.op button')],r=q.querySelector('.r'),go=q.querySelector('[data-go]');let c=null,n=0,ok=0,hecha=true;
 ops.forEach(o=>o.disabled=true);
 const suena=()=>toca(c.s,go,mm?0:1.3).then(x=>{if(!x){r.className='r no';r.textContent='No se ha podido cargar el sonido. Revisa la conexión y vuelve a pulsar.'}});
 go.onclick=()=>{
  if(hecha){if(mm){const p=al(PAR),k=al([0,1]);c={k,s:[p[1+k]],t:p[0]+(k?' menor':' mayor')}}else{const k=al([0,1,2]);c={k,s:PRO[k][1].split('|'),t:PRO[k][0]}}
   hecha=false;ops.forEach(o=>o.disabled=false);r.className='r';r.textContent='¿Qué has oído?';go.lastChild.textContent='Repetir'}
  suena()};
 ops.forEach((o,i)=>o.onclick=()=>{if(hecha)return;hecha=true;n++;const b=i===c.k;if(b)ok++;ops.forEach(x=>x.disabled=true);
  r.className='r '+(b?'ok':'no');r.textContent=(b?'¡Bien! Era ':'No, era ')+c.t+'. Llevas '+ok+' de '+n+'.';go.lastChild.textContent='Siguiente'});
});
})();
