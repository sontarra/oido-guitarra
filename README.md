# Oído de guitarra

Web gratuita en español para aprender a sacar acordes de guitarra de oído.

## Qué tiene
- **Acordes**: 17 tipos de acorde en las 12 tónicas, con diagrama y sonido.
- **Aprende**: método para sacar acordes y comparaciones de oído.
- **Lecciones**: 13 lecciones con micrófono, de Mi y La hasta cejillas y "sin pistas". Se desbloquean acertando 8 de 10; progreso y estrellas guardados en el navegador.
- **Entrena**: mayor/menor, tipo de acorde, grados y progresiones.
- **Tocar**: ejercicios con micrófono: la app toca un acorde y tú lo tocas en tu guitarra.
- **Afinar**: afinador por micrófono, automático o cuerda a cuerda, con sonido de referencia.
- **Ajustes** (⚙︎): elige tu guitarra (Española, Country, Surf, Rock, Blues) y su acabado, y la app toma sus colores. También tema claro/oscuro, Do Re Mi o C D E, modo zurdo, texto grande, volumen y borrar progreso.

## Cómo probarla
Online: https://sontarra.github.io/o-do-guitarra/ (también en el móvil).

En local: abre `index.html` en Chrome, Edge o Firefox y da permiso al micrófono.

## Técnica
- Un solo archivo HTML, sin dependencias.
- Sonido de guitarra sintetizado (Karplus-Strong).
- Reconocimiento de acordes: cromagrama del micrófono comparado con varias plantillas por acorde (abierto, cejilla en forma de Mi y de La, teórica), con corrección automática de afinación y pista del bajo.

## Pendiente
- [x] Probar el reconocimiento con guitarra real y anotar fallos (fallaban Sol y cejillas)
- [ ] Confirmar con guitarra real la mejora del reconocimiento de Sol y cejillas
- [x] Afinador (pestaña Afinar)
- [x] Lecciones con progreso: de acordes fáciles a difíciles, con más opciones en cada nivel
- [ ] Probar en el móvil las pestañas nuevas (Lecciones y Afinar)
- [x] Publicar en GitHub Pages (https, necesario para el micrófono en el móvil)
- [x] Ajustes de personalización y pestañas abajo en el móvil
- [x] Rediseño visual estilo app con temas de guitarra (5 modelos, 16 acabados)
- [ ] Revisar el rediseño en el móvil
- [ ] Convertir en PWA (instalable en el móvil)
