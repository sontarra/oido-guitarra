/* Acordora: funciona sin conexión.
   La página se pide primero a internet (para recibir siempre la última versión)
   y, si no hay conexión, se usa la copia guardada. */
const CACHE='og-v29',PISTAS='og-pistas'; // PISTAS: las canciones completas ya oídas. No se borra al actualizar la app, porque pesan mucho; si cambia una pista, cambia su nombre
const FILES=['./','index.html','cuenta.js','medir.js','banda.js','banda.css','privacidad.html','fonts.css','manifest.webmanifest','icons/auricorda-192.png','icons/auricorda-512.png','icons/auricorda-favicon.svg','icons/oreja.webp','icons/clavijero-s.webp','icons/metronomo-s.webp','icons/mastil-s.webp','icons/escalera-s.webp','icons/disco-s.webp','icons/guitarra-s.webp','icons/auriculares-s.webp','icons/libro-s.webp','icons/microfono-s.webp','icons/nota-s.webp','icons/pua-s.webp','icons/frente.webp','fonts/plus-jakarta-sans-latin.woff2'];
/* Cloudflare redirige «privacidad.html» a «privacidad» e «index.html» a «/». El navegador no acepta abrir una copia que venga de una redirección, así que se guarda limpia */
const limpia=async r=>r.redirected?new Response(await r.blob(),{status:r.status,headers:r.headers}):r;
const guarda=async(c,f)=>{const r=await fetch(f);if(!r.ok)throw new Error(f+' '+r.status);await c.put(f,await limpia(r))};
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>Promise.all(FILES.map(f=>guarda(c,f)))).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==CACHE&&k!==PISTAS&&k!=='og-aviso').map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
 const r=e.request;if(r.method!=='GET'||new URL(r.url).origin!==location.origin)return;
 const html=r.mode==='navigate'||r.destination==='document'||/\/((lang\/)?[a-z]{2}\.json|(cuenta|medir|banda)\.js|banda\.css|datos\.json)$/.test(new URL(r.url).pathname);
 if(html){e.respondWith(fetch(r).then(res=>{if(!res.ok)return res;const cp=res.clone(),u=new URL(r.url);if(r.mode==='navigate')u.search='';/* sin el código de acceso de la cuenta */caches.open(CACHE).then(c=>c.put(u.href,cp));return res}).catch(()=>caches.match(r).then(m=>m||caches.match(new URL(r.url).pathname+'.html')).then(m=>m||(/\/(guias|reto)\//.test(new URL(r.url).pathname)?Response.redirect('./'):caches.match('index.html')))));return}
 e.respondWith(caches.match(r).then(m=>m||fetch(r).then(res=>{if(res.ok){const cp=res.clone();caches.open(/\/banda\/.*\.mp3$/.test(r.url)?PISTAS:CACHE).then(c=>c.put(r,cp)).catch(()=>{})}return res})));
});
/* Recordatorio diario: el aviso llega vacío y el texto lo dejó escrito la app en este dispositivo (avTxt en index.html), ya en su idioma */
const fecha=n=>{const d=new Date();d.setHours(12,0,0,0);d.setDate(d.getDate()-n);return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
self.addEventListener('push',e=>{e.waitUntil((async()=>{
 let a=null;try{const r=await(await caches.open('og-aviso')).match('aviso');if(r)a=await r.json()}catch(x){}
 const es=(self.navigator.language||'es').startsWith('es');
 const body=!a?(es?'Hoy toca practicar. Con cinco minutos basta.':'Time to practise. Five minutes is enough.'):a.ult===fecha(0)?a.hecho:a.dia===fecha(0)?a.sem:a.ult===fecha(1)?a.racha:a.nada;
 await self.registration.showNotification('Acordora',{body,icon:'icons/auricorda-192.png',badge:'icons/auricorda-monochrome-512.png',tag:'practica'});
})())});
self.addEventListener('notificationclick',e=>{e.notification.close();e.waitUntil((async()=>{
 const cs=await self.clients.matchAll({type:'window',includeUncontrolled:true}),c=cs.find(c=>!/\/(guias|reto)\//.test(c.url));
 if(c)try{return await c.focus()}catch(x){}
 return self.clients.openWindow('./?utm_source=aviso#inicio');
})())});
