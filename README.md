# Acordora

Web gratuita para aprender guitarra y a sacar acordes de oído. En español, inglés, portugués, francés, alemán e italiano.

## Qué tiene
La app tiene 4 secciones (abajo en el móvil, arriba en el ordenador). Cada una tiene su portada y una barra para saltar entre sus apartados.

### Acordes
- **Diccionario de acordes**: 17 tipos de acorde en las 12 tónicas, con diagrama y sonido.
- **Aprende**: método para sacar acordes y comparaciones de oído.
- **Primeros pasos**: 18 lecciones en 4 unidades para empezar desde cero (la guitarra, leer y tocar, primeros acordes y primeras canciones).
- **Lecciones de acordes**: 42 lecciones en 8 unidades (mayores, menores, Do y Sol, tonalidades, séptimas, antes de la cejilla, cejillas y maestría). Todas abiertas: en orden o la que quieras. Cada lección tiene su propia pantalla con 3 pasos: Aprende (diagramas, consejos y sonido), Escucha (5 preguntas de oído, sin guitarra) y Toca (10 acordes con micrófono). Al final: estrellas y lista de acordes confundidos. Si el micro no está seguro de lo que ha oído, no cuenta como fallo, y se puede saltar un ejercicio.
- **Lecciones de ritmo y cambios**: 21 lecciones en 4 unidades (rasgueo, cambios de acorde, progresiones de canciones y cambios para tus canciones). En Toca la app escucha mientras tocas con cuenta atrás y pulsos en pantalla: mide si los golpes van a tiempo (rasgueo) y si en cada compás suena el acorde bueno (cambios).
- **Repaso de fallos**: la app guarda los acordes que fallas en las lecciones y prepara una lección de repaso con ellos (aparece en Lecciones de acordes). Cada acierto en el repaso los va quitando.
- **Entrena**: mayor/menor, tipo de acorde, grados y progresiones.
- **Tocar**: ejercicios con micrófono: la app toca un acorde y tú lo tocas en tu guitarra.

### Reto del día
- Uno al día, el mismo para todos (sale de la fecha, sin servidor), con cuatro intentos y dificultad que sube de lunes a domingo:
  - Lunes (fácil): la cuerda desafinada o cuatro acordes, por semanas.
  - Martes (medio): una melodía de cinco notas.
  - Miércoles (medio): la nota cambiada, una canción conocida con una nota que no es la suya.
  - Jueves (fácil): adivinar una canción por sus primeras notas.
  - Viernes (difícil): la canción disfrazada (al revés, con el ánimo cambiado, solo el ritmo o en el espejo).
  - Sábado (difícil): un acorde con siete caras o una melodía con las siete notas de la escala, por semanas.
  - Domingo (muy difícil): cinco acordes o seis notas, por semanas.
- Solo se dice qué está en su sitio, para que haga falta escuchar. Con cada fallo se abre una ayuda: nota a nota, solo el bajo, más lento, comparar con la casa o más notas de la canción.
- Archivo: los últimos 30 retos se pueden jugar en «Retos anteriores» o con `#reto/14`. Los intentos se guardan en el dispositivo y el resultado también en la cuenta (`og-retoA`), aparte de los del día, porque no cuentan para la racha. El enlace compartido lleva a ese reto: `reto/#14`.
- Resumen de la semana (`#semana`, `#semana/3`): puntos (a la primera, 10, 15, 20 o 25 según la dificultad; cada fallo quita una quinta parte), puesto entre todos, mejor reto, comparación con la semana anterior, lo que viene e imagen para compartir. Aparece en Inicio desde el lunes, y al acabar cada reto se ve cómo va la semana. El puesto sale de sumas anónimas (`supabase/retos.sql`) y solo se enseña a partir de 20 jugadores (`SMMIN`). Sin conexión, el resultado se guarda y se envía después (`og-reto-cola`). Solo se conecta en acordora.com.
- Al acabar: racha, calendario, estadísticas y «Retar a un amigo», que comparte los cuadros de colores y la dirección `reto/`. Esa página tiene imagen propia en 6 idiomas (se genera con `node herramientas/reto.mjs`) y lleva a la app. En Inicio, en Practicar y en https://acordora.com/#reto.

### Escalas
- 10 escalas: pentatónica menor y mayor, blues, mayor, menor natural, menor armónica, dórica, frigia, lidia y mixolidia.
- Cada escala en el mástil (17 trastes) en cualquier tónica, con todas sus posiciones, notas o intervalos, y sonido (escala y posición nota a nota).
- 2 o 3 bases para improvisar por escala (batería, bajo y guitarra sintetizados; shuffle, rock, pop, balada, funk, latino y metal), con tempo ajustable. Mientras suena, el mástil marca las notas del acorde de ese momento.
- **Lecciones de escalas**: 15 lecciones en 3 unidades (pentatónica menor, más allá de la primera caja, escala mayor). Aprende (mástil y digitación), Escucha (reconocer notas tocando el mástil) y Toca (la app escucha nota a nota y marca cada acierto). Las de improvisación ponen una base y marcan las notas del acorde que suena.
- **Adivina la escala**: ejercicio de oído en 4 niveles.

### Canciones
- 24 canciones tradicionales y de dominio público, sin letra: acordes por compases, base con batería, bajo, guitarra y melodía, tempo ajustable y modo micro que puntúa compás a compás.
- **Sácala de oído**: en cada canción se pueden ocultar los acordes y elegir el de cada compás escuchando; al comprobar, marca aciertos y fallos.
- **Melodía nota a nota**: en 21 de las 24 canciones, la melodía en tablatura (primera posición, trastes 0 a 4) con el nombre de cada nota debajo; al escucharla se marca la nota que suena. Con el micro la app espera a que toques cada nota. En su modo **Sácala de oído** las notas se ocultan y se buscan en un mástil en pantalla (o tocándolas con el micro), con pistas de si la buena es más aguda o más grave.
- **Canciones completas** (`#bandas`): dos canciones enteras con batería, bajo y guitarras grabadas («Luz de tarde», original, y «En la gruta del rey de la montaña», de Grieg). Cada una tiene tres guitarras para aprender, de fácil a difícil, y se aprende por partes: tablatura que avanza con la música, tres velocidades, repetir un trozo o unos compases, callar la guitarra propia y volumen de cada instrumento. **Con micro** tiene dos modos: «A tempo» (metrónomo, línea que avanza y cada nota marcada como bien, mal o no oída; con tres de cada cuatro bien se gana la estrella) y «Nota a nota» (la app espera a que suene cada nota o acorde). Estrellas: 1 al 60 % o nota a nota, 2 al 80 % y 3 al 100 %.
- **Sacar canciones de oído**: curso de 8 lecciones en 3 unidades (la tónica, los acordes y canciones de verdad), con ejemplos que suenan y preguntas de oído.

### Herramientas
- **Afinador**: por micrófono, automático o cuerda a cuerda, con sonido de referencia y 8 afinaciones (estándar, medio tono y un tono abajo, Drop D, Drop C, Open G, Open D y DADGAD).
- **Afinaciones**: qué es cada una, cómo suena y botón para afinar así.
- **Metrónomo**: 40–220 bpm, compases 2/4, 3/4, 4/4 y 6/8, marcar el tempo tocando; sigue sonando en otras pantallas (con botón para pararlo).
- **Grábate y compara**: grabas lo que tocas (una canción, práctica libre o lo que escribas) y comparas dos grabaciones de fechas distintas, al mismo volumen. Hasta 5 minutos cada una. Se guardan solo en el dispositivo (IndexedDB `acordora`), no en la cuenta, y se pueden descargar.

- **Ajustes** (⚙︎), por grupos: apariencia (modo automático, día o noche; texto grande; idioma), guitarra (cuerdas de acero o nylon, volumen, Do Re Mi o C D E, zurdo), progreso (nivel y objetivo, copiar, pegar y borrar) y aplicación (instalar, compartir, enviar una opinión y privacidad).

## Cómo probarla
Online: https://acordora.com (también en el móvil).

En local: abre `index.html` en Chrome, Edge o Firefox y da permiso al micrófono.

## Archivos
- `index.html`: toda la app (HTML + CSS + JS).
- `manifest.webmanifest`, `sw.js`, `icons/`: para instalarla como app (PWA) y usarla sin conexión.
- `fonts.css`, `fonts/`: tipografía (Plus Jakarta Sans) alojada en la propia web.
- `privacidad.html`: política de privacidad.
- `cuenta.js`: cuenta opcional (entrar con Google o con un código por correo, y sincronizar el progreso con Supabase). Arriba del archivo, `google` y `correo` activan cada forma de entrar; con las dos en `false` la cuenta no aparece en la app.
- `banda.js`, `banda.css` y `banda/<canción>/`: canciones completas. Solo se bajan al abrir una. `datos.json` lleva la tablatura, los trozos y los consejos, y hay un mp3 por instrumento y velocidad (unos 7 a 11 MB por velocidad). La ficha de cada canción está en `BANDAS`, en `index.html`. Los mp3 quedan guardados en el dispositivo para tocar sin conexión: si se cambia uno, hay que subir el número `v` de `datos.json` y el principio de su nombre. La batería (Naked Drums, de Wilkinson Audio, CC BY 4.0) obliga a citar a su autor: la cita está en la página de cada canción y en Ajustes.
- `medir.js`: contador de visitas anónimo (Umami, sin cookies). Solo cuenta en acordora.com. Apunta cada pantalla y estas acciones: «Lección abierta», «Lección terminada», «Canción abierta», «Canción terminada», «Micrófono activado», «Micrófono sin permiso», «Reto terminado», «Reto compartido», «Resumen compartido» y «Recordatorio activado». Para saber qué vídeo trae gente, su enlace lleva etiquetas: `https://acordora.com/?utm_source=tiktok&utm_campaign=nombre-del-video`.
- `supabase/avisos.sql` y `supabase/functions/recordatorio/`: recordatorio diario de práctica (Ajustes → Práctica). Cada 10 minutos la base de datos mira a quién le toca y la función envía el aviso; no avisa si ese día ya se ha cumplido el objetivo. Estos dos archivos no se publican al fusionar: hay que aplicarlos en Supabase. En iPhone solo funciona con la app instalada.
- `supabase/retos.sql`: sumas anónimas de los resultados de los retos. No se publica al fusionar: hay que aplicarlo en Supabase. Mientras no esté, la app funciona igual y no enseña el puesto.
- `supabase/cuentas.sql`: tabla, permisos y borrado de cuenta de la base de datos.
- `guias/`: páginas en español para que la gente encuentre la app desde Google (una carpeta por guía, con su sonido y sus ejercicios). Se generan con `node herramientas/guias.mjs`: para cambiar un texto o añadir una guía se edita ese archivo, no el HTML.
- `sitemap.xml`, `robots.txt`: lista de páginas para los buscadores. `sitemap.xml` también lo genera `herramientas/guias.mjs`.
- `lang/`: traducciones (en, pt, fr, de, it). La app está escrita en español y traduce los textos al mostrarlos.
- `samples/`: sonidos grabados de guitarra y bajo.

Los cambios se publican con un pull request en GitHub: al fusionarlo en `main`, la web se actualiza sola. No hace falta subir archivos a mano.

## Técnica
- La app es un solo archivo HTML. Lo único que carga de fuera es el contador de visitas, y funciona igual sin él.
- Sonido de guitarra sintetizado (Karplus-Strong mejorado: punto de pulsación, pérdidas por frecuencia, resonancia de caja, reverberación suave y rasgueo humanizado). Acero o nylon, a elegir en Ajustes.
- Reconocimiento de acordes: cromagrama del micrófono comparado con varias plantillas por acorde (abierto, cejilla en forma de Mi y de La, teórica), con corrección automática de afinación y pista del bajo.

## Pendiente
- [x] Probar el reconocimiento con guitarra real y anotar fallos (fallaban Sol y cejillas)
- [ ] Confirmar con guitarra real la mejora del reconocimiento de Sol y cejillas
- [x] Afinador (pestaña Afinar)
- [x] Lecciones con progreso: de acordes fáciles a difíciles, con más opciones en cada nivel
- [ ] Probar en el móvil las pestañas nuevas (Lecciones y Afinar)
- [x] Publicar en GitHub Pages (https, necesario para el micrófono en el móvil)
- [x] Ordenar el repositorio: sin copias sueltas de `lang/` y `samples/` en la raíz, y cambios por pull request (22 dic)
- [x] Ajustes de personalización y pestañas abajo en el móvil
- [x] Rediseño visual: 3 estilos con tipografía propia y detalles de guitarra (el progreso de lecciones se ve como un mástil)
- [ ] Revisar el rediseño en el móvil
- [x] Convertir en PWA (instalable en el móvil y sin conexión)
- [x] Tipografías alojadas en la web (sin Google Fonts) y página de privacidad
- [x] Interfaz más limpia: listas y desplegables en Aprende y Lecciones en lugar de cajas
- [x] 35 lecciones en 7 unidades, tarjetas de lección y detalles de diseño
- [x] Arreglado: en iPhone instalada, la cabecera quedaba debajo de la barra de estado
- [x] Sonido de guitarra más realista
- [x] Afinador: arreglado el fallo que impedía detectar el cambio de cuerda en modo Auto; detección más rápida (FFT) y con detección de ataque
- [x] Acordes: bajo detectado por armónicos (el micro del móvil apenas capta los graves), plantillas con más armónicos y decisión anticipada (~0,7 s en vez de 1,2 s)
- [x] Calibrar con grabaciones reales (20 dic): 10/10 acordes reales en ~0,5–0,6 s (antes 1,2 s); afinador reconoce las 6 cuerdas (Mi grave por octava, Si sin confusión con Mi grave)
- [x] Reorganización en 3 secciones: Oído, Escalas y Afinador (20 dic)
- [x] Sección Escalas con 10 escalas, posiciones, bases para improvisar y ejercicio de oído (20 dic)
- [x] Afinaciones alternativas y metrónomo (20 dic)
- [x] Lecciones separadas por cursos (acordes y escalas), todas abiertas, con pantalla propia y 3 pasos (20 dic)
- [x] Curso de ritmo y cambios y repaso de fallos (20 dic)
- [x] Lecciones de escalas: mástil horizontal recortado a los trastes de la lección (notas grandes), nota a tocar en azul (distinta de la tónica) y menos fallos falsos (20 dic)
- [x] Racha de días seguidos y objetivo diario de lecciones (en Oído, Escalas, páginas de cursos y al acabar cada lección) (20 dic)
- [x] Unidad nueva "Antes de la cejilla": Fa fácil de 4 cuerdas, Si7, blues en Mi y acordes sus2/sus4 (7 lecciones; el progreso guardado se traslada solo) (20 dic)
- [x] Bases más naturales: batería con muestras propias (varias versiones de cada golpe, sala, panorama y redobles), bajo de cuerda pulsada, rasgueos humanizados y limitador final contra la saturación (21 dic)
- [x] Guitarra más natural: resonancia de caja, dos vibraciones por cuerda, brillo según la fuerza, caída de afinación en el ataque y roce de púa (21 dic)
- [x] Guitarra (acero y nylon) y bajo con grabaciones reales (carpeta samples/, 1,3 MB; FluidR3 GM de Frank Wen, CC BY 3.0, crédito en Ajustes y en privacidad.html). Si no cargan, suena la guitarra sintetizada (21 dic)
- [x] Pantalla Inicio (pestaña nueva y portada por defecto): 3 preguntas iniciales (nivel, objetivo, lecciones al día), "Hoy toca" según el perfil, racha, otros cursos, repaso y herramientas (21 dic)
- [x] Curso "Primeros pasos" (9 lecciones desde cero): partes de la guitarra, postura y púa, las seis cuerdas, afinar, diagramas, tablaturas, primeras notas, Mi menor y primer cambio (21 dic)
- [x] Micro más sensible para acordes: se puede rasguear bastante más suave (unos 8–10 dB) sin perder precisión (21 dic)
- [ ] Escuchar las bases nuevas en el móvil y decir qué instrumento sigue sonando artificial
- [ ] Probar con guitarra el paso Toca de ritmo (golpes a tiempo y cambios por compás)
- [ ] Probar con guitarra el paso Toca de las lecciones de escalas (ahora con margen de afinación y espera antes de contar un fallo)
- [ ] Escuchar las bases en el móvil y ajustar el volumen de batería, bajo y guitarra si hace falta
- [ ] Probar la instalación en Android y en iPhone
- [x] Decidir monetización: gratis y, más adelante, un pago único; sin anuncios (22 dic)
- [x] Idiomas: inglés, portugués, francés, alemán e italiano, además de español. Se elige solo según el idioma del navegador y se cambia en Ajustes. Nombres de notas según el idioma (en alemán H y B) (21 dic)
- [x] Canciones (22 dic): 12 canciones tradicionales y de dominio público (Martinillo, Himno de la alegría, Estrellita, Cumpleaños feliz, Jingle Bells, When the Saints, Noche de paz, Blues en La, Greensleeves, La casa del sol naciente, La bamba, Canon de Pachelbel). Acordes por compases, base con batería, bajo, guitarra y melodía, tempo ajustable y modo micro que puntúa compás a compás. En Acordes › Canciones y en Inicio
- [x] La sección Oído pasa a llamarse Acordes, y su apartado Acordes (los diagramas) pasa a llamarse Diccionario (22 dic)
- [x] Sección Canciones (22 dic): pestaña propia con las 12 canciones, curso "Sacar canciones de oído" (8 lecciones: tónica, mayor o menor, cuándo cambia el acorde, acordes I, IV y V y acordes de canciones reales) y modo "Sácala de oído" en cada canción (acordes ocultos, eliges el de cada compás y compruebas)
- [x] Melodía nota a nota en las canciones (22 dic): tablatura con nombres de notas, seguirla con el micro y sacarla de oído en un mástil en pantalla. Melodías contrastadas con partituras de dominio público (Martinillo, Himno de la alegría, Estrellita, Cumpleaños feliz, Jingle Bells, Noche de paz y Greensleeves enteras; When the Saints solo el comienzo; la del Canon es una línea simplificada)
- [ ] Probar la melodía con el micro con guitarra de verdad (que reconozca bien las notas seguidas)
- [ ] Probar las canciones con guitarra: que las melodías suenen bien y que el micro puntúe con justicia
- [ ] Probar el curso de sacar de oído y el modo "Sácala de oído" en el móvil
- [ ] Revisar las traducciones con hablantes nativos (las hizo Claude)
- [x] privacidad.html en español e inglés (inglés para el resto de idiomas) (23 dic)
- [ ] Traducir la descripción de la tienda/manifest
- [x] Nombre nuevo, Auricorda, y logo nuevo: oreja con seis clavijas (22 dic)
- [x] Nombre definitivo: Acordora (22 dic; antes Auricorda). El logo no cambia. No se tocan los archivos icons/auricorda-*, las claves og-* ni el prefijo AURICORDA1. de los códigos de progreso
- [x] Registrar el dominio (acordora.com, 22 dic)
- [ ] Más adelante, con la app en Google Play: elegir el color del icono en Ajustes, con temas de temporada (Navidad)
- [x] Cuenta opcional para guardar el progreso y seguirlo en otro dispositivo: código y pruebas con servidor simulado (22 dic)
- [x] Proyecto «auricorda» creado en Supabase (plan gratuito, París) (22 dic)
- [x] Tabla y permisos creados en él con `supabase/cuentas.sql`; comprobado que sin sesión no se puede leer ni escribir (22 dic)
- [x] Entrada con Google activada en acordora.com (22 dic)
- [x] Probar la entrada con Google en el móvil y en el ordenador con una cuenta real (22 dic)
- [ ] Verificar la marca en Google para que al entrar ponga «Acordora» y no la dirección de supabase.co
- [x] Entrada con un código por correo (Resend, desde hola@acordora.com) (22 dic)
- [x] Registro DMARC de acordora.com en Cloudflare para que los correos no caigan en spam (22 dic)
- [x] Responsable y correo de contacto en privacidad.html (22 dic)
- [x] Copiar y pegar el progreso en Ajustes, sin cuenta, para cambiar de dirección web o de dispositivo (22 dic)
- [x] Rediseño de la interfaz (22 dic): estilo Acordora, una sola barra arriba en el móvil, menos texto, racha solo en Inicio, afinador con esfera y aguja, y portada de Acordes por grupos
- [x] Arreglado: en Entrena, al responder no salía el resultado ni se contaban los aciertos (22 dic)
- [x] Interfaz más simple (22 dic): bienvenida solo la primera vez, preguntas de una en una, pantallas para elegir (MENU en index.html) con las opciones dentro de cada apartado, menos cajas y la oreja del logo recortada, con clavijas que giran (icons/oreja.webp, 8 fotogramas)
- [x] Imágenes 3D con movimiento en las secciones (icons/clavijero, metronomo, mastil, escalera y disco.webp, tiras de fotogramas), Herramientas con Afinar y Metrónomo, y tarjetas en las lecciones (22 dic)
- [x] Acabado más profesional (22 dic): estilo Acordora con modo día (crema) y modo noche (azul), tarjetas verdes y letra Plus Jakarta Sans, opciones en tarjetas con objetos 3D (guitarra, auriculares, libro, micrófono, nota y púa), afinador con regla y clavijero, tablatura con ritmo y cuadro de acordes nuevos
- [x] Ajustes nuevos por grupos (22 dic); se retiran de momento los estilos Clásica, Vintage y Rock (siguen en el historial, PR 6) y su sonido pasa a un ajuste propio
- [x] Objetos 3D rehechos con materiales reales (madera, cuero, acero, vinilo) y más resolución: icons/x.webp y, a la mitad, icons/x-s.webp para tarjetas pequeñas (22 dic)
- [x] Arreglado: al pulsar «Repetir» al final de las lecciones tipo test (Primeros pasos y Sacar canciones de oído) la pantalla quedaba vacía (22 dic)
- [x] Repaso general de fallos (22 dic): los ejercicios de Tocar ya no siguen sonando al cambiar de pantalla; el metrónomo de las lecciones de ritmo se calla al salir; «Empezar de nuevo» en la melodía vuelve a escuchar; el micrófono se puede reactivar si el sistema lo corta; primera posición de la pentatónica mayor de Mi corregida; ayuda del micrófono al día; textos que faltaban por traducir; la app instalada se abre en Inicio
- [x] La pantalla no se apaga mientras suena una base, una canción o el metrónomo, ni mientras el micrófono escucha (22 dic)
- [ ] Comprobar en el móvil que la pantalla sigue encendida al improvisar
- [x] Canciones con el micro: cada compás se corrige al momento, se ve qué acorde se oye y avisa si no llega sonido
- [x] Notas repetidas en las melodías y escalas, tempo al tocar los acordes con el micro e Himno de la alegría en Do (empieza en Mi, Mi, Fa, Sol)
- [x] Canciones con el micro: se corrige cada acorde del compás por separado y ya no da por bueno uno parecido
- [x] Nombres de las notas bien escritos en acordes, tonalidades, escalas y melodías: Mi mayor lleva Sol#, no Lab (23 dic)
- [x] Cribado de fallos: permiso del micro que llegaba tarde, afinador y melodías con tarjetas de sonido a 96 kHz, y tempo que marcaba «tarde» de más
- [x] Canciones: pulsos del compás a la vista, con cada acorde en el pulso en que entra; aviso de «pronto» o «tarde» solo cuando el desvío es claro; Cumpleaños feliz cambia a Re en el tercer pulso
- [x] Tablatura y acordes: la pantalla baja sola mientras se toca, también con el micro
- [x] Lecciones de rasgueo: nuevo reconocimiento de los golpes, cada golpe marcado mientras se toca, metrónomo que no confunde al micro, el sonido se corta al cambiar de paso y respuestas legibles de día y de noche
- [ ] Probar el rediseño en un móvil de verdad
- [x] Guías para Google: 6 páginas con diagramas, sonido y ejercicios, mapa del sitio y título y descripción de la portada (23 dic)
- [x] Dar de alta acordora.com en Google Search Console y enviar el mapa del sitio (23 dic)
- [ ] A los 2 o 3 meses, ver qué guías reciben visitas y ampliar por ahí
- [x] Contador de visitas anónimo con Umami en la app, las guías y la página de privacidad (23 dic)
- [ ] Comprobar en el panel de Umami que llegan las visitas, y desactivar las propias desde la página de privacidad
- [ ] Poner etiquetas utm_ en los enlaces de los vídeos y de los perfiles de redes
- [x] Preparar el lanzamiento (23 dic): aviso al abrir la app dentro de TikTok, Instagram y otras (ahí el micrófono suele fallar), con botón para copiar el enlace; compartir y enviar opiniones o fallos desde Ajustes. Quien llega por un enlace compartido se cuenta en Umami como `utm_source=compartir`
- [x] Sin aviso previo del micrófono dentro de TikTok e Instagram, porque en Instagram de iPhone funciona: si falla, el mensaje de ayuda deja copiar el enlace (23 dic)
- [ ] Probar el micrófono dentro de TikTok y en Android
- [x] App preparada para servirse desde Cloudflare (`wrangler.jsonc` y `.assetsignore`), sin perder el uso sin conexión (23 dic)
- [x] Si no se puede enviar el código por correo, la app propone entrar con Google (23 dic)
- [x] Subir a 100 por hora el límite de correos en Supabase (Authentication > Rate Limits)
- [x] 12 canciones más, todas de dominio público (24 dic): La cucaracha, Clementine, Oh, du lieber Augustin, Drunken Sailor, Au clair de la lune, Amazing Grace, Red River Valley, Auld Lang Syne, Canción de cuna de Brahms, O Tannenbaum, Adeste fideles y Korobéiniki, con acordes, melodía y modos de oído
- [x] 14 lecciones más para principiantes (24 dic): 9 en Primeros pasos y 5 en Ritmo y cambios
- [ ] Probar con guitarra las canciones y lecciones nuevas
- [x] Grábate y compara, en Herramientas (24 dic)
- [ ] Probar Grábate y compara con guitarra en iPhone y en Android: que se oiga bien y que la descarga funcione
- [x] Pasar acordora.com de GitHub Pages a Cloudflare (23 dic)
- [x] Reto del día: cuatro acordes de oído, los mismos para todos, con resultado para compartir (24 dic)
- [x] Recordatorio diario de práctica con avisos en el móvil y el ordenador (24 dic)
- [x] Al acabar la primera lección o el primer reto, la app ofrece el recordatorio (24 dic)
- [ ] Comprobar que el recordatorio llega en un iPhone con la app instalada y en un Android
- [x] Reto del día mejorado (24 dic): cuatro intentos y solo se dice qué está en su sitio, para que no se pueda ganar sin escuchar; una ayuda de oído con cada fallo; un reto distinto según el día (acordes, melodía, adivinar la canción y uno difícil el domingo); racha, calendario y estadísticas
- [x] Página propia para compartir el reto (`reto/`, con imagen y texto en los 6 idiomas; se genera con `node herramientas/reto.mjs`)
- [x] Cinco retos nuevos (la cuerda desafinada, la nota cambiada, la canción disfrazada, un acorde con siete caras y seis notas) y dificultad a la vista, desde el 28 dic
- [x] Archivo de los últimos 30 retos, con el progreso guardado (24 dic)
- [x] Resumen de la semana con el puesto entre todos los jugadores (24 dic)
- [ ] Probar los retos nuevos en el móvil: que las melodías y las ayudas se oigan bien
- [ ] Cuando haya más jugadores: comparar tu resultado con el de los demás
- [x] Primeros pasos (25 dic): en las lecciones de melodía se toca leyendo la tablatura, con corrección nota a nota
- [x] La voz, los silbidos, los ruidos y las cuerdas sueltas ya no cuentan como el acorde que se pide (25 dic)
- [x] Sonido con el iPhone en silencio o vibración (iOS 17 o posterior) y más margen de sonido en Android para que no cruja (25 dic)
- [ ] Comprobar en un iPhone en vibración y en el Android donde crujía el reto
- [x] Canciones completas con banda, por partes y con micro: «Luz de tarde» y «En la gruta del rey de la montaña» (25 dic)
- [ ] Probar las canciones completas en un iPhone y con guitarra de verdad, sobre todo «Con micro» con una eléctrica desenchufada (se adapta al ruido de la habitación) y el arpegio con las cuerdas sonando
- [ ] Quitar `prueba-micro.html` antes de fusionar las canciones completas: es una página temporal para grabar una guitarra y ajustar el micro
