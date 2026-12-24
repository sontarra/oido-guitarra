/* Acordora: funciona sin conexión.
   La página se pide primero a internet (para recibir siempre la última versión)
   y, si no hay conexión, se usa la copia guardada. */
const CACHE='og-v23';
const FILES=['./','index.html','cuenta.js','medir.js','privacidad.html','fonts.css','manifest.webmanifest','icons/auricorda-192.png','icons/auricorda-512.png','icons/auricorda-favicon.svg','icons/oreja.webp','icons/clavijero-s.webp','icons/metronomo-s.webp','icons/mastil-s.webp','icons/escalera-s.webp','icons/disco-s.webp','icons/guitarra-s.webp','icons/auriculares-s.webp','icons/libro-s.webp','icons/microfono-s.webp','icons/nota-s.webp','icons/pua-s.webp','icons/frente.webp','fonts/plus-jakarta-sans-latin.woff2'];
/* Cloudflare redirige «privacidad.html» a «privacidad» e «index.html» a «/». El navegador no acepta abrir una copia que venga de una redirección, así que se guarda limpia */
const limpia=async r=>r.redirected?new Response(await r.blob(),{status:r.status,headers:r.headers}):r;
const guarda=async(c,f)=>{const r=await fetch(f);if(!r.ok)throw new Error(f+' '+r.status);await c.put(f,await limpia(r))};
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>Promise.all(FILES.map(f=>guarda(c,f)))).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
 const r=e.request;if(r.method!=='GET'||new URL(r.url).origin!==location.origin)return;
 const html=r.mode==='navigate'||r.destination==='document'||/\/((lang\/)?[a-z]{2}\.json|(cuenta|medir)\.js)$/.test(new URL(r.url).pathname);
 if(html){e.respondWith(fetch(r).then(res=>{if(!res.ok)return res;const cp=res.clone(),u=new URL(r.url);if(r.mode==='navigate')u.search='';/* sin el código de acceso de la cuenta */caches.open(CACHE).then(c=>c.put(u.href,cp));return res}).catch(()=>caches.match(r).then(m=>m||caches.match(new URL(r.url).pathname+'.html')).then(m=>m||(new URL(r.url).pathname.includes('/guias/')?Response.redirect('./'):caches.match('index.html')))));return}
 e.respondWith(caches.match(r).then(m=>m||fetch(r).then(res=>{if(res.ok){const cp=res.clone();caches.open(CACHE).then(c=>c.put(r,cp))}return res})));
});
