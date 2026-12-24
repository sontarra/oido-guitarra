/* Genera reto/ (y reto/en/, reto/fr/…): la dirección que se comparte con el resultado del reto del día.
   Son páginas mínimas con su propia imagen y su texto para WhatsApp y las redes; al abrirlas llevan al reto dentro de la app.
   Uso: node herramientas/reto.mjs   (necesita Playwright y Chromium para dibujar las imágenes) */
import {writeFileSync,mkdirSync,readFileSync} from 'node:fs';
import {createRequire} from 'node:module';
const {chromium}=createRequire(import.meta.url)(process.env.PLAYWRIGHT||'playwright');
const RAIZ=new URL('../',import.meta.url),WEB='https://acordora.com/',b64=f=>readFileSync(new URL(f,RAIZ)).toString('base64');
const T={
 es:['¿Sacas el reto de hoy?','Escucha y adivina. Cuatro intentos, uno nuevo cada día.','Abrir el reto'],
 en:['Can you crack today’s challenge?','Listen and guess. Four tries, a new one every day.','Open the challenge'],
 pt:['Você acerta o desafio de hoje?','Ouça e adivinhe. Quatro tentativas, um novo a cada dia.','Abrir o desafio'],
 fr:['Tu trouves le défi du jour ?','Écoute et devine. Quatre essais, un nouveau chaque jour.','Ouvrir le défi'],
 de:['Schaffst du das Tagesrätsel?','Hör zu und rate. Vier Versuche, jeden Tag ein neues.','Rätsel öffnen'],
 it:['Risolvi la sfida di oggi?','Ascolta e indovina. Quattro tentativi, una nuova ogni giorno.','Apri la sfida']};
const dibujo=l=>`<!DOCTYPE html><meta charset="utf-8"><style>@font-face{font-family:P;src:url(data:font/woff2;base64,${b64('fonts/plus-jakarta-sans-latin.woff2')});font-weight:200 800}
*{box-sizing:border-box}body{margin:0;width:1200px;height:630px;background:#17664e;color:#fdf8ea;font-family:P;display:grid;grid-template-columns:1fr 440px;gap:56px;align-items:center;padding:0 80px}
h1{font-size:${l==='es'||l==='it'?70:62}px;line-height:1.08;letter-spacing:-.03em;font-weight:800;margin:0 0 22px}p{font-size:31px;line-height:1.35;font-weight:500;margin:0 0 38px}.m{display:flex;align-items:center;gap:18px;font-size:32px;font-weight:700}.m img{width:64px;border-radius:15px}
.g{display:grid;grid-template-columns:repeat(4,1fr);gap:16px}.g i{aspect-ratio:1;border-radius:20px;background:#0f4a38}.g i.y{background:#fdf8ea}.g i.q{background:none;border:5px dashed rgba(253,248,234,.5)}</style>
<div><h1>${T[l][0]}</h1><p>${T[l][1]}</p><div class="m"><img src="data:image/png;base64,${b64('icons/auricorda-192.png')}">acordora.com</div></div>
<div class="g">${'nyny'.split('').concat('yyny'.split(''),'qqqq'.split('')).map(c=>`<i class="${c}"></i>`).join('')}</div>`;
const b=await chromium.launch(),p=await b.newPage({viewport:{width:1200,height:630}});
for(const l in T){
 const dir='reto/'+(l==='es'?'':l+'/'),up=l==='es'?'../':'../../',[t,d,a]=T[l],img=`reto/img/${l}.jpg`;
 mkdirSync(new URL(dir,RAIZ),{recursive:true});mkdirSync(new URL('reto/img/',RAIZ),{recursive:true});
 await p.setContent(dibujo(l));await p.evaluate(()=>document.fonts.ready);
 await p.screenshot({path:new URL(img,RAIZ).pathname,type:'jpeg',quality:88});
 writeFileSync(new URL(dir+'index.html',RAIZ),`<!DOCTYPE html>
<html lang="${l}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="robots" content="noindex">
<title>${t} · Acordora</title>
<meta name="description" content="${d}">
<meta property="og:type" content="website">
<meta property="og:site_name" content="Acordora">
<meta property="og:url" content="${WEB+dir}">
<meta property="og:title" content="${t}">
<meta property="og:description" content="${d}">
<meta property="og:image" content="${WEB+img}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="${up}icons/auricorda-favicon.svg">
<script>/* las etiquetas utm_ de la dirección se conservan; sin ellas, cuenta como reto compartido. El número tras # es el reto: reto/#14 */
location.replace('${up}'+(/[?&]utm_source=/.test(location.search)?location.search:'?utm_source=reto')+'#reto'+(/^#\\d{1,5}$/.test(location.hash)?'/'+location.hash.slice(1):''))</script>
<style>body{margin:0;min-height:100vh;display:grid;place-items:center;background:#17664e;font:600 20px system-ui}a{color:#fdf8ea}</style>
</head>
<body><a href="${up}?utm_source=reto#reto">${a}</a></body>
</html>
`)}
await b.close();
