/* Genera las guías para buscadores (guias/<nombre>/index.html), su portada y sitemap.xml.
   Uso: node herramientas/guias.mjs
   Para añadir una guía: un objeto más en GUIAS, y volver a ejecutar. No editar a mano el HTML generado. */
import {writeFileSync,mkdirSync,readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
const RAIZ=new URL('../',import.meta.url),WEB='https://acordora.com/';
const lee=f=>readFileSync(new URL(f,RAIZ)),ver=f=>createHash('md5').update(lee(f)).digest('hex').slice(0,8);
const esc=s=>s.replace(/&/g,'&amp;').replace(/"/g,'&quot;').replace(/</g,'&lt;');
const PLAY='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 4l14 8-14 8z" fill="currentColor"/></svg>';
const NOTAS=['Do','Do#','Re','Mib','Mi','Fa','Fa#','Sol','Sol#','La','Sib','Si'],AL=[40,45,50,55,59,64];
const oye=(p,t='Escuchar',paso,aria)=>`<button class="b s" type="button" data-toca="${p}"${paso?` data-paso="${paso}"`:''}${aria?` aria-label="${esc(aria)}"`:''}>${PLAY}${t}</button>`;
/* p: trastes de la 6ª a la 1ª cuerda ("x02210"); d: dedos ("x02310"); c: cejilla [traste, desde qué cuerda 0-5] */
function dibujo(p,d,c,n){
 const x=i=>30+i*28,y=44,H=36,F=4;let s=`<svg class="dg" viewBox="0 0 200 222" role="img" aria-label="Diagrama de ${esc(n)}: ${[...p].map((f,i)=>`${6-i}ª ${f==='x'?'no se toca':f==='0'?'al aire':'traste '+f}`).join(', ')}">`;
 for(let k=0;k<=F;k++)s+=`<line class="l" x1="30" x2="170" y1="${y+k*H}" y2="${y+k*H}" stroke-width="2"/>`;
 for(let i=0;i<6;i++)s+=`<line class="l" x1="${x(i)}" x2="${x(i)}" y1="${y}" y2="${y+F*H}" stroke-width="${(2.6-i*.3).toFixed(1)}"/>`;
 s+=`<line class="z" x1="28" x2="172" y1="${y-2}" y2="${y-2}"/>`;
 if(c)s+=`<rect class="d" x="${x(c[1])-11}" y="${y+(c[0]-.5)*H-11}" width="${x(5)-x(c[1])+22}" height="22" rx="11"/>`;
 [...p].forEach((f,i)=>{
  if(f==='x'){s+=`<text x="${x(i)}" y="${y-13}">✕</text>`;return}
  if(f==='0')s+=`<circle class="o" cx="${x(i)}" cy="${y-18}" r="6"/>`;
  else{const Y=y+(f-.5)*H;if(!(c&&c[0]==f&&i>=c[1]))s+=`<circle class="d" cx="${x(i)}" cy="${Y}" r="12"/>`;s+=`<text class="k" x="${x(i)}" y="${Y+5}">${d[i]}</text>`}
  s+=`<text x="${x(i)}" y="${y+F*H+21}">${NOTAS[(AL[i]+ +f)%12]}</text>`});
 return s+'</svg>';
}
const A=(p,d,n,en,txt,c)=>`<li>${dibujo(p,d,c,n)}<h3>${n} <small>${en}</small></h3><p>${txt}</p>${oye(p,'Escuchar',0,'Escuchar '+n)}</li>`;
const acordes=(...l)=>`<ul class="ac">${l.join('')}</ul>`;
const fila=(...l)=>`<ul class="fila">${l.map(([t,s,p,paso])=>`<li><span><b>${t}</b><span>${s}</span></span>${oye(p,'Oír',paso,'Oír '+t)}</li>`).join('')}</ul>`;
const tabla=(cab,...f)=>`<div class="tb"><table><thead><tr>${cab.map(x=>`<th scope="col">${x}</th>`).join('')}</tr></thead><tbody>${f.map(r=>`<tr>${r.map(x=>`<td>${x}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
const quiz=(k,t,s,ops)=>`<div class="qz" data-qz="${k}"><h3>${t}</h3><p>${s}</p><button class="b" type="button" data-go>${PLAY}<span>Empezar</span></button><div class="op">${ops.map(o=>`<button class="b s" type="button">${o}</button>`).join('')}</div><p class="r" role="status"></p></div>`;
const g=(s,t)=>`<a href="../${s}/">${t}</a>`;

const MIM=A('022000','023000','Mi menor','Em','Dos dedos juntos en el traste 2. Suenan las seis cuerdas, así que no hay que esquivar ninguna.'),
MI=A('022100','023100','Mi','E','Como Mi menor, y añades el índice en el traste 1 de la 3ª cuerda.'),
LAM=A('x02210','x02310','La menor','Am','La misma forma que Mi, una cuerda más abajo. La 6ª no se toca.'),
LA=A('x02220','x01230','La','A','Tres dedos en fila en el traste 2. Van apretados: acércalos todo lo que puedas al traste 3. La 6ª no se toca.'),
RE=A('xx0232','xx0132','Re','D','Un triángulo en las tres cuerdas agudas. Rasguea solo desde la 4ª.'),
REM=A('xx0231','xx0231','Re menor','Dm','Como Re, pero la 1ª cuerda baja al traste 1. Rasguea desde la 4ª.'),
DO=A('x32010','x32010','Do','C','Una escalera: trastes 3, 2 y 1. Arquea los dedos para que la 3ª y la 1ª suenen al aire.'),
SOL=A('320003','210003','Sol','G','Los dedos se estiran hasta las dos cuerdas de los extremos. Suenan las seis.');

const GUIAS=[
{s:'sacar-acordes-de-oido',im:'auriculares',corto:'Sacar los acordes de una canción de oído',res:'El método paso a paso, con ejemplos que suenan.',
 title:'Cómo sacar los acordes de una canción de oído (guitarra)',
 desc:'Método paso a paso para sacar canciones de oído con la guitarra: encontrar la tónica, saber si es mayor o menor y probar los acordes que encajan. Con ejemplos que suenan.',
 h1:'Cómo sacar los acordes de una canción de oído',
 lead:'No hace falta tener un oído especial. La mayoría de canciones usan pocos acordes, y casi siempre son de la misma familia. Si encuentras el primero, el resto se reduce a probar cinco o seis.',
 cta:['Practícalo con canciones de verdad','En Acordora hay 24 canciones tradicionales con los acordes ocultos: escuchas, eliges el de cada compás y la app te dice cuáles has acertado. También hay un curso corto que empieza desde cero.','sacar-de-oido','Empezar el curso gratis'],
 otras:['acordes-mayores-y-menores','acordes-para-principiantes','detector-de-acordes'],
 b:`<h2>1. Afina antes de empezar</h2>
<p>Si tu guitarra está un poco desafinada, ningún acorde encajará del todo y pensarás que el fallo es tuyo. ${g('afinador-de-guitarra','Afínala')} primero. Si con la guitarra bien afinada nada encaja, puede que la grabación esté medio tono más abajo: es habitual en el rock.</p>
<h2>2. Busca la nota donde la canción descansa</h2>
<p>Es la tónica: la nota que suena a «ya está, se acabó». Suele ser la última del bajo. Para encontrarla:</p>
<ol><li>Escucha el final del estribillo o de la canción y tararea la nota más estable.</li><li>Sin dejar de tararearla, sube traste a traste por la 6ª cuerda hasta que tu voz y la guitarra coincidan.</li><li>Mira en qué traste estás. El 0 es la cuerda al aire:</li></ol>
${tabla(['Traste','0','1','3','5','7','8','10'],['Nota','Mi','Fa','Sol','La','Si','Do','Re'])}
<p>Los trastes que faltan son los sostenidos: el 2 es Fa#, el 4 es Sol#, y así.</p>
<h2>3. Decide si es mayor o menor</h2>
<p>Toca sobre la canción el acorde mayor de esa nota y después el menor. Uno de los dos chocará. Escucha la diferencia con La:</p>
${fila(['La mayor','Más abierto y luminoso.','x02220'],['La menor','Más oscuro. Solo cambia una nota.','x02210'])}
<p>Si todavía te cuesta distinguirlos, empieza por ${g('acordes-mayores-y-menores','esta guía de acordes mayores y menores')}, que tiene un ejercicio.</p>
<h2>4. Prueba solo los acordes de la familia</h2>
<p>Cada tonalidad tiene unos acordes que encajan entre sí. Busca tu tónica en la primera columna. Los tres mayores salen en casi todas las canciones, así que pruébalos primero.</p>
${tabla(['Tónica','Mayores','Menores'],['Do','Do · Fa · Sol','Lam · Rem · Mim'],['Sol','Sol · Do · Re','Mim · Lam · Sim'],['Re','Re · Sol · La','Sim · Mim · Fa#m'],['La','La · Re · Mi','Fa#m · Sim · Do#m'],['Mi','Mi · La · Si','Do#m · Fa#m · Sol#m'])}
<p>¿La tónica es menor? Búscala en la columna de la derecha, en primer lugar, y usa los acordes de esa fila. Una canción en La menor, por ejemplo, usa los de la fila de Do, y a menudo también Mi mayor.</p>
<h2>5. Marca dónde cambia y sigue el bajo</h2>
<p>Escucha la canción sin tocar y da una palmada en cada cambio. Suelen caer al principio del compás. Después fíjate en la nota del bajo en cada cambio: muchas veces es la que da nombre al acorde.</p>
<h2>6. Reconoce las progresiones que se repiten</h2>
<p>Muchas canciones comparten la misma secuencia de acordes. Cuando te suenen estas tres, las reconocerás en otras canciones. Aquí están en la tonalidad de Sol:</p>
${fila(['Sol · Do · Re · Sol','La base del folk, el rock and roll y muchas canciones infantiles.','320003|x32010|xx0232|320003',1.3],['Sol · Re · Mim · Do','La más usada del pop.','320003|xx0232|022000|x32010',1.3],['Mim · Do · Sol · Re','Los mismos cuatro acordes empezando por el menor: suena más melancólica.','022000|x32010|320003|xx0232',1.3])}
${quiz('prog','¿Qué progresión suena?','Escucha primero las tres de arriba. Después, a ver si las distingues.',['Sol · Do · Re · Sol','Sol · Re · Mim · Do','Mim · Do · Sol · Re'])}
<h2>Si te atascas</h2>
<ul><li><b>Casi encaja, pero no del todo.</b> Prueba el relativo: Do y La menor comparten dos notas, igual que Sol y Mi menor. Es la confusión más común.</li><li><b>Falta «picante».</b> Prueba la séptima: Re7 en lugar de Re.</li><li><b>Va demasiado rápido.</b> Baja la velocidad en el reproductor. En YouTube está en el icono de ajustes.</li><li><b>No oyes el bajo.</b> Usa auriculares. En los altavoces del móvil apenas suena.</li></ul>
<p>Empieza por canciones de dos o tres acordes, y comprueba después con una versión escrita. Las primeras cuestan mucho más que las siguientes.</p>`},

{s:'acorde-fa-sin-cejilla',im:'pua',corto:'El acorde de Fa sin cejilla',res:'Tres versiones fáciles y cómo llegar a la completa.',
 title:'Acorde de Fa (F) sin cejilla: 3 formas fáciles en guitarra',
 desc:'Tres formas de tocar el acorde de Fa (F) en la guitarra sin hacer la cejilla completa, con diagramas, dedos y sonido. Y cómo pasar poco a poco al Fa con cejilla.',
 h1:'Acorde de Fa sin cejilla: tres formas fáciles',
 lead:'El Fa es donde mucha gente se atasca, porque la cejilla pide una fuerza que al principio no se tiene. Estas versiones te dejan tocar canciones con Fa desde hoy.',
 cta:['Practica el Fa fácil con el micrófono','La unidad «Antes de la cejilla» empieza con el Fa de cuatro cuerdas y lo mezcla con Do, Sol y La menor. Tocas con tu guitarra y la app te dice si ha sonado bien.','lecciones','Ver las lecciones gratis'],
 otras:['acordes-para-principiantes','sacar-acordes-de-oido','detector-de-acordes'],
 b:`<h2>Las tres versiones, de más fácil a más completa</h2>
${acordes(A('xx3210','xx3210','Fa séptima mayor','Fmaj7','Un dedo por cuerda y la 1ª al aire. No es un Fa exacto: suena más suave, pero en canciones tranquilas en Do suele quedar bien.'),A('xx321x','xx321x','Fa de tres cuerdas','F','Fa de verdad, sin tumbar ningún dedo. Toca solo las cuerdas 4ª, 3ª y 2ª, y apaga la 1ª rozándola con el índice.'),A('xx3211','xx3211','Fa fácil','F','El índice pisa a la vez las cuerdas 1ª y 2ª. Es la que más usarás: suena llena y te prepara para la cejilla.',[1,4]))}
<p>En los tres casos, rasguea solo desde la 4ª cuerda. Si se cuela la 6ª al aire, un Mi grave, el acorde sonará mal aunque los dedos estén perfectos.</p>
<h2>Cuál usar en cada momento</h2>
<ul><li><b>Llevas pocas semanas:</b> Fa séptima mayor. Si en alguna canción no encaja, pasa al de tres cuerdas.</li><li><b>Tocas arpegios:</b> el de tres cuerdas funciona muy bien.</li><li><b>Rasgueas canciones:</b> el Fa fácil, con cuatro cuerdas.</li></ul>
<h2>El cambio de Do a Fa</h2>
<p>Es el cambio que más vas a encontrar, y tiene truco: el índice ya está en su sitio. En Do pisa la 2ª cuerda en el traste 1. Para llegar al Fa fácil:</p>
<ol><li>Deja el índice donde está y túmbalo un poco hasta que pise también la 1ª cuerda.</li><li>Mueve el dedo medio de la 4ª a la 3ª cuerda, sin salir del traste 2.</li><li>Mueve el anular de la 5ª a la 4ª cuerda, sin salir del traste 3.</li></ol>
${fila(['Do · Fa · Do · Fa','Practícalo despacio, un acorde cada cuatro pulsos.','x32010|xx3211|x32010|xx3211',1.8],['Do · Fa · Sol · Do','Tres acordes que ya dan para muchas canciones.','x32010|xx3211|320003|x32010',1.8])}
<h2>Otra salida: cambiar de tonalidad con una cejilla mecánica</h2>
<p>La cejilla mecánica, también llamada capo, es la pinza que se coloca en el mástil. Si una canción está en Do y tiene Fa, ponla en el traste 5 y toca como si estuviera en Sol. Suena igual de alta y el Fa desaparece:</p>
${tabla(['En Do','Do','Fa','Sol','Lam','Rem'],['Tocas','Sol','Do','Re','Mim','Lam'])}
<h2>Cómo pasar al Fa con cejilla</h2>
${acordes(A('133211','134211','Fa con cejilla','F','El índice cubre las seis cuerdas en el traste 1. La forma de los otros dedos es la de Mi mayor.',[1,0]))}
<ul><li><b>Apoya el lado del índice,</b> no la yema. El borde es más duro y las cuerdas no se hunden entre las articulaciones.</li><li><b>Pégalo al traste,</b> sin ponerte encima. Cuanto más lejos, más fuerza necesitas.</li><li><b>Tira con el brazo.</b> La fuerza sale de llevar el brazo un poco hacia atrás, no de apretar el pulgar.</li><li><b>Empieza más arriba.</b> La misma forma en el traste 5 es un La y cuesta bastante menos. Cuando salga limpia, baja traste a traste hasta el 1.</li></ul>
<p>Practica un par de minutos al día y para si te duele la mano. Y si ni en el traste 5 suena, mira la guitarra: con las cuerdas muy altas, la cejilla es difícil para cualquiera, y un ajuste en una tienda puede arreglarlo.</p>`},

{s:'acordes-mayores-y-menores',im:'mastil',corto:'Distinguir acordes mayores y menores',res:'Qué cambia, cómo oírlo y un ejercicio.',
 title:'Acordes mayores y menores: cómo distinguirlos de oído',
 desc:'Qué diferencia un acorde mayor de uno menor y cómo reconocerlos de oído. Compara La, Mi y Re con sus menores y practica con un ejercicio gratis en la misma página.',
 h1:'Acordes mayores y menores: cómo distinguirlos de oído',
 lead:'Entre un acorde mayor y su menor solo cambia una nota. Aprender a oírla es el primer paso para sacar canciones de oído.',
 cta:['Sigue entrenando el oído','En Acordora hay más ejercicios como este: tipos de acorde, grados y progresiones. No hace falta guitarra, y la app lleva la cuenta de tus aciertos.','entrena','Entrenar gratis'],
 otras:['sacar-acordes-de-oido','acordes-para-principiantes','acorde-fa-sin-cejilla'],
 b:`<h2>Escucha la diferencia</h2>
<p>Pulsa varias veces cada pareja, primero el mayor y luego el menor.</p>
${fila(['La → La menor','La nota que cambia está en la 2ª cuerda.','x02220|x02210',1.8],['Mi → Mi menor','La que cambia está en la 3ª cuerda.','022100|022000',1.8],['Re → Re menor','La que cambia está en la 1ª cuerda, la más aguda: es donde mejor se oye.','xx0232|xx0231',1.8])}
${quiz('mm','¿Mayor o menor?','Suena un acorde de La, Mi o Re. Escúchalo las veces que quieras y elige.',['Mayor','Menor'])}
<h2>Qué cambia entre los dos</h2>
<p>Un acorde básico tiene tres notas: la que le da nombre (la tónica), la tercera y la quinta. La que cambia es la tercera: en el acorde mayor está 4 semitonos por encima de la tónica, y en el menor, 3. Un semitono es un traste.</p>
${tabla(['Acorde','Tónica','Tercera','Quinta'],['La (A)','La','<b>Do#</b>','Mi'],['La menor (Am)','La','<b>Do</b>','Mi'],['Mi (E)','Mi','<b>Sol#</b>','Si'],['Mi menor (Em)','Mi','<b>Sol</b>','Si'],['Re (D)','Re','<b>Fa#</b>','La'],['Re menor (Dm)','Re','<b>Fa</b>','La'])}
<h2>Compáralos en la guitarra</h2>
${acordes(LA,LAM,MI,MIM,RE,REM)}
<h2>Tres trucos para reconocerlos</h2>
<ul><li><b>Canta la tercera.</b> Toca el acorde y busca con la voz la nota del medio. Al pasar del mayor al menor, notarás que tu voz tiene que bajar un poco.</li><li><b>Compara siempre con el otro.</b> Un acorde suelto engaña. Si dudas, imagina o toca su pareja y pregúntate cuál de los dos era.</li><li><b>No te fíes solo de «alegre» y «triste».</b> Ayuda al empezar, pero el ritmo y la melodía engañan: hay canciones muy bailables en tono menor y baladas tristes en tono mayor.</li></ul>
<p>Cinco minutos al día funcionan mejor que una hora el domingo. Cuando aciertes casi siempre, pasa a ${g('sacar-acordes-de-oido','sacar los acordes de una canción')}.</p>`},

{s:'detector-de-acordes',im:'microfono',corto:'Detector de acordes por micrófono',res:'Toca un acorde y descubre cuál es.',
 title:'Detector de acordes de guitarra por micrófono, gratis',
 desc:'Toca un acorde en tu guitarra y la app te dice cuál es, usando el micrófono del móvil o del ordenador. Gratis, sin instalar nada y sin enviar el sonido a ningún sitio.',
 h1:'Detector de acordes de guitarra por micrófono',
 lead:'Toca un acorde y Acordora te dice cuál es. Funciona en el navegador del móvil o del ordenador, sin instalar nada y sin crear una cuenta.',
 boton:['tocar/0','Abrir el detector'],
 cta:['Prueba el detector','Pulsa el botón, permite el micrófono y rasguea un acorde. Es gratis y no tiene anuncios.','tocar/0','Abrir el detector'],
 otras:['sacar-acordes-de-oido','afinador-de-guitarra','acorde-fa-sin-cejilla'],
 b:`<h2>Cómo se usa</h2>
<ol><li>Abre el detector y activa el micrófono. El navegador te pedirá permiso.</li><li>Rasguea el acorde una vez y déjalo sonar.</li><li>En un momento verás su nombre.</li></ol>
<h2>Qué acordes reconoce</h2>
<p>Los mayores, los menores, los de séptima (como La7) y los menores con séptima (como Lam7), en las 12 notas. Da igual si los tocas abiertos o con cejilla, y sirve para guitarra española, acústica y eléctrica.</p>
<p>Está pensado para una guitarra sola. No separa los instrumentos de una canción grabada, así que con música de fondo puede fallar. Para eso, aprende a ${g('sacar-acordes-de-oido','sacar los acordes de oído')}: el detector te servirá para comprobar lo que tocas.</p>
<h2>Si no acierta</h2>
<ul><li><b>Afina primero.</b> Es la causa más sencilla de arreglar. Tienes un ${g('afinador-de-guitarra','afinador gratis')}.</li><li><b>Toca solo las cuerdas del acorde.</b> En La menor, por ejemplo, la 6ª no se toca. Si suena, confunde.</li><li><b>Rasguea una sola vez.</b> Muchos golpes seguidos mezclan un acorde con el siguiente.</li><li><b>Acerca el móvil</b> a la guitarra, a medio metro o menos, y evita la tele o la música de fondo.</li><li><b>Pulsa cuerda a cuerda.</b> Si alguna suena apagada, al acorde le falta una nota. Por eso sirve también para revisar tu postura.</li></ul>
<h2>Acordes que se parecen</h2>
<p>Algunos comparten casi todas las notas, y a cualquiera le cuesta distinguirlos, también de oído:</p>
${fila(['Do y La menor','Comparten Do y Mi.','x32010|x02210',1.8],['Sol y Mi menor','Comparten Sol y Si.','320003|022000',1.8],['La y La7','La7 es un La con una nota más.','x02220|x02020',1.8])}
<h2>Qué pasa con el sonido</h2>
<p>Se analiza dentro de tu dispositivo, en el momento. No se graba ni se envía a ningún servidor. Está explicado en la <a href="../../privacidad.html">página de privacidad</a>.</p>`},

{s:'afinador-de-guitarra',im:'clavijero',corto:'Afinar la guitarra',res:'Con el micrófono o de oído, cuerda a cuerda.',
 title:'Afinador de guitarra online gratis: con micrófono o de oído',
 desc:'Afina la guitarra con el micrófono o escuchando cada cuerda. Afinador online gratis, sin instalar nada, con afinación estándar, Drop D, medio tono abajo y más.',
 h1:'Afinador de guitarra online, con micrófono o de oído',
 lead:'Abre el afinador, permite el micrófono y toca una cuerda: verás si tienes que subir o bajar. ¿Prefieres hacerlo de oído? Aquí suena cada cuerda.',
 boton:['afinar','Abrir el afinador'],
 cta:['Afina con el micrófono','Detecta sola la cuerda que tocas y tiene 8 afinaciones. Es gratis, sin anuncios y sin registro.','afinar','Abrir el afinador'],
 otras:['acordes-para-principiantes','detector-de-acordes','sacar-acordes-de-oido'],
 b:`<h2>Las cuerdas, una a una</h2>
<p>Pulsa una, toca la misma en tu guitarra y gira la clavija hasta que las dos suenen igual.</p>
<div class="cu">${[['Mi','6ª, grave',40],['La','5ª',45],['Re','4ª',50],['Sol','3ª',55],['Si','2ª',59],['Mi','1ª, aguda',64]].map(([n,c,m])=>`<button type="button" data-toca="${m}">${n}<small>${c}</small></button>`).join('')}</div>
<p>La 6ª es la más gruesa y queda arriba cuando tocas; la 1ª es la más fina. En inglés verás E, A, D, G, B, E.</p>
<h2>Cómo afinar de oído</h2>
<ol><li>Toca la cuerda y escucha si está más grave o más aguda que la referencia. Si no lo tienes claro, tararea las dos.</li><li>Baja un poco la cuerda y luego súbela despacio hasta la nota. Si terminas subiendo, aguanta mejor.</li><li>Cuando estén muy cerca, oirás una ondulación, como un «uauaua». Cuanto más lenta, más cerca estás. Cuando desaparece, está afinada.</li><li>Repasa las seis: al tensar una, las demás se mueven un poco.</li></ol>
<h2>El método del traste 5</h2>
<p>Sirve cuando no tienes ninguna referencia. Dejas la 6ª como está y ajustas las demás a partir de ella:</p>
${tabla(['Pisa aquí','Suena igual que'],['6ª cuerda, traste 5','5ª al aire (La)'],['5ª cuerda, traste 5','4ª al aire (Re)'],['4ª cuerda, traste 5','3ª al aire (Sol)'],['3ª cuerda, traste <b>4</b>','2ª al aire (Si)'],['2ª cuerda, traste 5','1ª al aire (Mi)'])}
<p>La guitarra quedará afinada consigo misma. Para tocar con otras personas o encima de un disco, necesitas que la 6ª sea un Mi exacto.</p>
<h2>Otras afinaciones</h2>
<p>De la 6ª a la 1ª. Todas están en el afinador:</p>
${tabla(['Afinación','Cuerdas','Para qué'],['Estándar','Mi La Re Sol Si Mi','Casi todo'],['Medio tono abajo','Mib Lab Reb Solb Sib Mib','Rock y cantar más cómodo'],['Drop D','Re La Re Sol Si Mi','Riffs graves'],['Open G','Re Sol Re Sol Si Re','Slide y rock clásico'],['Open D','Re La Re Fa# La Re','Slide, folk y blues'],['DADGAD','Re La Re Sol La Re','Música celta y folk'])}
<h2>¿Se desafina enseguida?</h2>
<ul><li><b>Cuerdas nuevas:</b> es normal los primeros días, sobre todo con las de nylon. Estíralas con suavidad y vuelve a afinar.</li><li><b>Cambios de temperatura:</b> la madera y las cuerdas se mueven. Afina cada vez que cojas la guitarra.</li><li><b>Mal enrolladas:</b> si la cuerda da pocas vueltas a la clavija o están cruzadas, resbala.</li></ul>`},

{s:'acordes-para-principiantes',im:'guitarra',corto:'Los 8 primeros acordes',res:'Con diagramas, dedos y sonido, en orden.',
 title:'Acordes de guitarra para principiantes: los 8 primeros',
 desc:'Los 8 acordes de guitarra que conviene aprender primero, en orden, con diagramas, qué dedo va en cada cuerda y cómo suena cada uno. Y canciones que puedes tocar con ellos.',
 h1:'Los 8 primeros acordes de guitarra',
 lead:'Con estos ocho puedes tocar muchísimas canciones, y ninguno lleva cejilla. Están en el orden en que conviene aprenderlos.',
 cta:['Apréndelos con la app escuchándote','Las lecciones empiezan con dos o tres acordes: ves el diagrama, los distingues de oído y los tocas con tu guitarra. La app te dice si han sonado bien.','lecciones','Ver las lecciones gratis'],
 otras:['acorde-fa-sin-cejilla','acordes-mayores-y-menores','afinador-de-guitarra'],
 b:`<h2>Cómo leer los diagramas</h2>
<p>Es el mástil visto de frente, con la guitarra de pie. La línea vertical de la izquierda es la 6ª cuerda, la más gruesa. Los números son los dedos: 1 índice, 2 medio, 3 anular y 4 meñique. Un círculo arriba es una cuerda al aire, y una ✕, una que no se toca. Debajo está la nota de cada cuerda.</p>
<h2>Primero: Mi menor, Mi, La menor y La</h2>
${acordes(MIM,MI,LAM,LA)}
<h2>Después: Re, Re menor, Do y Sol</h2>
${acordes(RE,REM,DO,SOL)}
<h2>Combinaciones para empezar a tocar</h2>
${fila(['Mim · Lam','Los dedos apenas se mueven. El mejor primer cambio.','022000|x02210|022000|x02210',1.6],['La · Re · Mi','Tres acordes para blues, rock y rumbas.','x02220|xx0232|022100|x02220',1.6],['Sol · Re · Mim · Do','La progresión más usada del pop.','320003|xx0232|022000|x32010',1.6],['Lam · Rem · Mi · Lam','Suena más dramática. Muy común en tono menor.','x02210|xx0231|022100|x02210',1.6])}
<h2>Que suenen limpios</h2>
<ul><li><b>Pisa cerca del traste,</b> sin ponerte encima. Con la mitad de fuerza suena mejor.</li><li><b>Usa la punta del dedo</b> y arquéalo, para no apagar la cuerda de al lado.</li><li><b>Comprueba cuerda a cuerda.</b> Si una zumba o no suena, corrige ese dedo antes de seguir.</li><li><b>Pulgar detrás del mástil,</b> más o menos a la altura del dedo medio.</li></ul>
<h2>Que los cambios salgan a tiempo</h2>
<p>Elige dos acordes y cuenta cuántas veces cambias de uno a otro en un minuto. Apúntalo y repite al día siguiente. Cuando pases de 30, ya puedes usarlos en una canción lenta. Busca también los dedos que no se mueven: de La menor a Do solo cambia el anular.</p>
<p>Las yemas duelen las primeras semanas y luego se endurecen. Mejor diez minutos cada día que una hora de golpe. El siguiente reto suele ser ${g('acorde-fa-sin-cejilla','el acorde de Fa, que puedes tocar sin cejilla')}.</p>`}
];

const FECHA=process.env.FECHA||new Date().toISOString().slice(0,10);
const PUB='2026-12-23';
function pagina(o){
 const up=o.s?'../../':'../',url=WEB+'guias/'+(o.s?o.s+'/':''),img=WEB+'guias/img/'+(o.s||'guias')+'.jpg';
 const migas={'@type':'BreadcrumbList',itemListElement:[['Acordora',WEB],['Guías',WEB+'guias/'],...(o.s?[[o.corto,url]]:[])].map(([name,item],i)=>({'@type':'ListItem',position:i+1,name,item}))};
 const org={'@type':'Organization',name:'Acordora',url:WEB,logo:WEB+'icons/auricorda-512.png'};
 const ld={'@context':'https://schema.org','@graph':[migas,...(o.s?[{'@type':'Article',headline:o.h1,description:o.desc,image:img,inLanguage:'es',datePublished:PUB,dateModified:FECHA,author:org,publisher:org,mainEntityOfPage:url}]:[])]};
 return `<!DOCTYPE html>
<html lang="es">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(o.title)}</title>
<meta name="description" content="${esc(o.desc)}">
<link rel="canonical" href="${url}">
<meta property="og:type" content="${o.s?'article':'website'}">
<meta property="og:site_name" content="Acordora">
<meta property="og:locale" content="es_ES">
<meta property="og:title" content="${esc(o.title)}">
<meta property="og:description" content="${esc(o.desc)}">
<meta property="og:url" content="${url}">
<meta property="og:image" content="${img}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="${up}icons/auricorda-favicon-32.png" sizes="32x32" type="image/png">
<link rel="icon" href="${up}icons/auricorda-favicon.svg" sizes="any" type="image/svg+xml">
<link rel="apple-touch-icon" href="${up}icons/auricorda-180.png">
<link rel="stylesheet" href="${up}fonts.css">
<link rel="stylesheet" href="${up}guias/guias.css?v=${ver('guias/guias.css')}">
<script>try{var m=(JSON.parse(localStorage.getItem('og-cfg'))||{}).modo}catch(e){}document.documentElement.dataset.modo=m==='dia'||m==='noche'?m:matchMedia('(prefers-color-scheme:dark)').matches?'noche':'dia'</script>
<script type="application/ld+json">${JSON.stringify(ld).replace(/</g,'\\u003c')}</script>
</head>
<body>
<header class="top"><div class="w"><a class="marca" href="${up}"><img src="${up}icons/auricorda-180.png" alt="" width="34" height="34">Acordora</a><a class="b s" href="${up}">Abrir la app</a></div></header>
<main class="w">
${o.s?`<nav class="miga" aria-label="Estás en"><a href="../">Guías</a></nav>
<div class="hero"><div><h1>${o.h1}</h1><p class="lead">${o.lead}</p>${o.boton?`<a class="b" href="${up}#${o.boton[0]}">${o.boton[1]}</a>`:''}</div><img src="${up}guias/img/${o.im}.webp" alt=""></div>
<article>
${o.b.replace(/<(p|ul|ol)>/g,'<$1 class="t">')}
</article>
<section class="cta"><h2>${o.cta[0]}</h2><p>${o.cta[1]}</p><a class="b" href="${up}#${o.cta[2]}">${o.cta[3]}</a></section>
<h2>Sigue con</h2>
${tarjetas(o.otras.map(s=>GUIAS.find(x=>x.s===s)),'../',up)}`:o.b}
</main>
<footer><div class="w"><span>Acordora es una app gratuita para aprender guitarra y sacar acordes de oído.</span><a href="${up}">La app</a>${o.s?'<a href="../">Todas las guías</a>':''}<a href="${up}privacidad.html">Privacidad</a><a href="mailto:acordora.app@gmail.com">Contacto</a></div></footer>
${o.s?`<script src="${up}guias/guias.js?v=${ver('guias/guias.js')}" defer></script>\n`:''}<script src="${up}medir.js" data-pagina defer></script>
</body>
</html>
`;}
function tarjetas(l,pre,up){return `<ul class="mas">${l.map(x=>`<li><a href="${pre}${x.s}/"><img src="${up}guias/img/${x.im}.webp" alt="" loading="lazy"><span><b>${x.corto}</b><small>${x.res}</small></span></a></li>`).join('')}</ul>`}

for(const o of GUIAS){mkdirSync(new URL(`guias/${o.s}/`,RAIZ),{recursive:true});writeFileSync(new URL(`guias/${o.s}/index.html`,RAIZ),pagina(o))}
writeFileSync(new URL('guias/index.html',RAIZ),pagina({s:'',title:'Guías de guitarra gratis: acordes, oído y afinación | Acordora',desc:'Guías cortas para aprender guitarra: primeros acordes, Fa sin cejilla, sacar canciones de oído, distinguir mayores y menores, afinar y detectar acordes. Con sonido.',
 b:`<div style="padding-top:36px"><h1>Guías de guitarra</h1><p class="lead">Cortas, con diagramas y sonido. Puedes practicar cada una gratis en la app.</p></div>
${tarjetas(['acordes-para-principiantes','acorde-fa-sin-cejilla','acordes-mayores-y-menores','sacar-acordes-de-oido','afinador-de-guitarra','detector-de-acordes'].map(s=>GUIAS.find(x=>x.s===s)),'','../')}
<section class="cta"><h2>Aprende con la app</h2><p>Lecciones paso a paso, canciones, escalas, afinador y metrónomo. Escucha tu guitarra por el micrófono y te dice si vas bien.</p><a class="b" href="../">Abrir Acordora gratis</a></section>`}));
const urls=['','guias/',...GUIAS.map(o=>`guias/${o.s}/`)];
writeFileSync(new URL('sitemap.xml',RAIZ),`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map(u=>`<url><loc>${WEB}${u}</loc><lastmod>${FECHA}</lastmod></url>`).join('\n')}\n</urlset>\n`);
if(process.argv[2]==='datos')console.log(JSON.stringify([{s:'guias',im:'libro',h1:'Guías de guitarra'},...GUIAS.map(({s,im,h1})=>({s,im,h1}))]));
else console.log(urls.length+' direcciones en sitemap.xml');
