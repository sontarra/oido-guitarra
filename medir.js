/* Contador de visitas anónimo (Umami, sin cookies). El panel está en https://cloud.umami.is
   Solo cuenta en acordora.com: ni en local ni en copias. Si no carga (sin conexión o con un bloqueador), la app sigue igual.
   Umami cobra por acción: cada pantalla y cada Medir.accion() es una. No añadir datos extra a las acciones, porque cada dato cuenta como otra. */
window.Medir=(()=>{
 const ID='b1f067e9-f6b0-4e12-8045-36ec89997293',NO='umami.disabled'; // la clave NO la respeta también el propio script de Umami
 const yo=document.currentScript,off=()=>{try{return !!localStorage.getItem(NO)}catch(e){return false}};
 const on=location.hostname==='acordora.com';
 let cola=[],listo=false,ruta=null,q='',ref='';
 /* De la dirección solo se guardan las etiquetas utm_ (de qué vídeo o red viene). Nunca lo demás: al entrar con Google lleva el código de acceso */
 const p=new URLSearchParams(location.search),u=new URLSearchParams();
 p.forEach((v,k)=>{if(/^utm_(source|medium|campaign|content|term)$/.test(k))u.set(k,v.slice(0,80))});
 if([...u].length)q='?'+u;
 try{const r=new URL(document.referrer);if(!p.has('code')&&!p.has('error'))ref=r.origin===location.origin?r.pathname:r.origin+r.pathname}catch(e){}
 const manda=d=>{if(!on||off())return;if(listo)envia(d);else if(cola&&cola.length<40)cola.push(d)};
 const envia=d=>{try{umami.track(b=>({website:b.website,screen:b.screen,language:b.language,hostname:b.hostname,title:document.title,...d}))}catch(e){}};
 if(on&&!off()){
  const s=document.createElement('script');s.async=true;s.src='https://cloud.umami.is/script.js';
  s.dataset.websiteId=ID;s.dataset.autoTrack='false';s.dataset.domains='acordora.com';
  s.onload=()=>{listo=!!window.umami;if(listo)cola.forEach(envia);cola=null};s.onerror=()=>{cola=null};
  document.head.appendChild(s);
 }
 const hechas=new Set();
 const M={
  /* Una pantalla vista. Repetir la misma no cuenta */
  vista(r){if(r===ruta)return;const d={url:r+q,referrer:ruta===null?ref:ruta};ruta=r;q='';manda(d)},
  /* Algo que hace la persona. Con una=true, solo la primera vez desde que abre la app */
  accion(n,una){if(una){if(hechas.has(n))return;hechas.add(n)}manda({url:ruta||location.pathname,referrer:'',name:n})},
  get apagado(){return off()},
  apagar(v){try{v?localStorage.setItem(NO,'1'):localStorage.removeItem(NO)}catch(e){}}
 };
 if(yo&&yo.hasAttribute('data-pagina'))M.vista(location.pathname.replace(/index\.html$/,''));
 return M;
})();
