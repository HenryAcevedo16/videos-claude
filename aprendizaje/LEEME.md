# aprendizaje

Lo que vamos aprendiendo al construir.

## Decisiones tomadas
- **Personaje:** Chispa, la historiadora. Levita turquesa, pañuelo, pluma, pergamino y anteojos redondos. Su rasgo único es el mechón en forma de rayo.
- **Hogar:** la azotea al atardecer, sobre una ciudad de tejados rojos con torres de reloj.
- **Lo que más te gustó:** los cambios de cámara y los movimientos. La cámara es la pieza prioritaria del motor.

## Estilo Historically (diciembre 2026) — decisiones nuevas
- **Personaje:** Chispa redibujada en plano 2D, contorno negro grueso, cabeza blanca. 5 caras: normal, sorpresa, feliz, susto, enojo. Archivo: `personajes_v2/dibujar.mjs` (exporta `PERSONAJES`).
- **Hogar:** B · El archivo (su biblioteca): estantes, ventana en arco con la ciudad, escritorio con globo, pergaminos y vela, alfombra roja. Archivo: `lugares_v2/dibujar_lugares.mjs` (`archivo()`).
- **Cómo se mueve Historically (visto a 6 imágenes/seg, `investigacion/analisis/historically/movimiento/`):** es 2D de "recortables": cabeza, brazos y objetos son piezas que giran sobre un punto (el rey echa la cabeza atrás, el brazo sube el muslo de pollo). El fondo va en capas que se deslizan a distinta velocidad (lo de delante más rápido) y la cámara hace zoom o paneo suave. Los personajes "rebotan" un poco al caminar. Las palabras del subtítulo entran una a una y la palabra clave aparece grande y se encoge.
- **Motor 2D de prueba** (`motor2d/`, ver su LEEME): una sola escena sirve en vertical y horizontal porque el lugar es ancho y la cámara apunta a marcas. Videos: `salidas/prueba2d_short.mp4` y `salidas/prueba2d_largo.mp4`. Si no gusta, se vuelve al 3D.
- Lecciones de la prueba: el ancho de las letras se calculaba corto y se pegaban ("SUGLOBO"); de noche el tinte azul fuerte apagaba la cara (bajado a 0.3); "entre" dos marcas muy separadas aleja demasiado la cámara en vertical.
- Descartados: Tito (cartero con bigote), Nube (exploradora con búho), la azotea plana y la torre del reloj por dentro.

## Cosas técnicas que aprendimos
- Las páginas 3D **necesitan un servidor local** (`python -m http.server 5173` en la carpeta del proyecto). Si se abren como archivo, no cargan Three.js.
- El personaje es una **hoja plana que siempre gira hacia la cámara**. Así se ve 2D dentro del mundo 3D, igual que en el canal de referencia.
- Si la cámara se aleja, el lugar necesita objetos **en todas las direcciones**. Si no, se ve el vacío.
- Los objetos pequeños (palitos, tubos) se ven mal en primer plano: hay que hacerlos más gruesos.
- `lugares_prueba.html` es la prueba vieja de los 3 lugares. El motor de verdad está en `motor/`.

## Lo que aprendimos en la escena de 15 s (v1 → v2)
- **Ritmo:** el canal cambia de encuadre cada ~2.5 s. Nuestra v1 cambiaba cada ~7.7 s y se sentía lenta.
- **Enseñar lo que se dice:** si la voz dice "ladrones", la cámara tiene que estar viendo ladrones. La v1 se quedaba en la azotea.
- **Empezar con el personaje:** la v1 abría con un reloj quieto; la v2 abre con Chispa y el reloj juntos.
- **Luz más clara:** la v1 era más oscura y con mucha niebla rosa. La referencia es más luminosa.
- **El resplandor (bloom) se pasa fácil:** quemaba las caras blancas. Hay que dejarlo solo para las luces.
- **Letra de subtítulos:** Montserrat no cargaba al grabar y salía letra con serifa. Ahora hay letra de reserva gruesa.
- **Falta todavía:** música de fondo, poses del personaje (brazos que se mueven) y efectos de velocidad.

## v3: poses, música y "se ve lo que se dice"
- **Pedido tuyo:** cuando la voz nombra algo, en pantalla tiene que verse ESO en ese momento. Cada toma se ata a una palabra (reloj, torre, ladrones, leyenda, ciudad, campana, tiendas, puertas, medianoche, guardias).
- Si la historia nombra algo que el mundo no tiene (la campana), hay que construirlo antes de grabar.
- Las puertas abrían hacia dentro de la pared y no se veían: revisar siempre de cerca lo que se mueve.
- Mezcla usada (voz + música que se agacha + efectos):
  `ffmpeg -i voz.mp3 -i fondo_musica.wav -i fondo_efectos.wav -filter_complex "[0:a]aresample=44100,asplit=2[v][vs];[1:a]volume=0.32[m];[m][vs]sidechaincompress=threshold=0.03:ratio=3:attack=20:release=300[md];[2:a]volume=0.45[fx];[v][md][fx]amix=inputs=3:normalize=0:duration=first,alimiter=limit=0.95" mezcla.mp3`

## Historia completa del reloj (43 s) — aprobada
- Video final: `salidas/reloj_completo.mp4` (copia para móvil: `salidas/reloj_completo_movil.mp4`). Escena: `reloj_completo.html`.
- **Cámara calmada (te gustó así):** ~30 tomas en 43 s, pasos de 0.7 s, movimientos suaves, recorridos cortos. Unas 15 tomas por minuto.
- La luz puede cambiar a mitad del video (tarde → noche → amanecer) y cada luz lleva su exposición.
- Los extras pueden moverse (`pasos`, `mover`), esconderse (`aparece` con varios tramos) y tumbarse (`inclinar`).
- Al publicar: en la descripción poner que es una **leyenda inventada**, no un hecho real.

## Teutoburgo 15 s · de v1 a v2 (lo que aprendimos al compararnos con Historically)
| Medida | Historically (muchas vistas) | v1 | v2 |
|---|---|---|---|
| Cortes secos por minuto | 9,5–23 | 36 | 20 |
| Cambios de imagen por minuto | 16–42 | 68 | 40 |
| Toma más larga | 3–6 s | 2,2 s | 4 s |
| Brillo | 122–137 | 148 | 118 |
| Saturación | 66–108 | 106 | 101 |
- v1 cortaba demasiado y saltaba de lugar en lugar: cansa y no deja ver nada. **Regla: una toma por idea; el cambio va DENTRO de la toma** (zoom lento con `altoDesde`, temblor solo en el impacto con `golpes`, letreros que aparecen).
- v1 era plana, de frente y muy clara. v2 añade sombras pintadas en los personajes (`sombras: true`), papel tapiz y vetas de madera, luz con volumen (arriba clara, abajo oscura) y ambientes nuevos: `interior`, `calido`, `pergamino`, `nublado`.
- Cámara torcida (`giro`) solo en momentos de tensión; primer plano extremo de la puerta para el golpe.
- Chiste de pantalla tipo videojuego (barra "DIGNIDAD" que baja con cada golpe): es lo que más se parece al humor del canal.
- "Se ve lo que se dice": al decir "Germania" el letrero GERMANIA debe verse entero (había que alejar la cámara).
- Lo que aún falta: muebles en perspectiva 3/4 y personajes de perfil o 3/4; ahora todo sigue de frente.

## Teutoburgo · short completo (49,6 s) — escenas2d/teutoburgo_short.mjs
- Se construye encima de la v2 aprobada: los 12,6 s primeros son la v2 y luego siguen 16 tomas nuevas.
- Piezas nuevas reutilizables:
  - personajes/germanos.mjs: varo, arminio (con casco que se quita), germano(n), suetonio
  - caras nuevas: triste y malvado
  - lugares/teutoburgo.mjs: campamento, y bosqueOscuro con ojos entre los árboles y restos de batalla
  - el mapa tiene ahora la opción `desvio`
  - luz `tormenta`
  - sonidos lluvia, trueno y espadas
- La lluvia se dibuja ENCIMA de la pantalla, no en el lugar: así se ve igual con cualquier zoom.
- Los ojos del bosque iban en la capa del fondo y los tapaban los pinos del medio: lo que tiene que verse va en la capa de delante.
- Medidas:
  - cortes: 15 en 49,5 s (unos 18 por minuto)
  - cambios de imagen: 38,8 por minuto
  - brillo: 102, más oscuro que el canal (122–137) por la parte del bosque con tormenta

## Textura y detalle ("que se vea pintado") — pedido del usuario
- motor2d/textura.mjs:
  - manchas, trazos (pinceladas), vetas, hierba, piedras, hojas, niebla;
  - `texturizar(lugar, extra)` añade todo eso a cada capa sin tocar el dibujo original.
- grabar.mjs pone un grano de papel encima de cada cuadro (mezcla soft-light), como si el dibujo estuviera sobre papel. Se apaga con `grano: 0`.
- Primera prueba demasiado suave: a tamaño de móvil no se notaba. Hubo que subir la fuerza unas 1,8 veces.
- Lo que más se nota:
  - los pinos con pisos de ramas, luz y sombra;
  - el mapa como pergamino manchado;
  - los paneles y antorchas en la pared del palacio;
  - la niebla entre capas;
  - cajas, armas y leña en el campamento.
- Cuidado: en suelos claros, muchas manchas oscuras parecen suciedad (se bajó en el palacio).
- Grabar cuesta más: unos 104 s para 50 s de video (antes, 43 s).

## Más detalle aún (short v3)
- Profundidad: escena.mjs desenfoca las capas lejanas (p < 0,8 → 2,2 px) y las muy cercanas (p > 1,2 → 5 px). Se ajusta con `capa.desenfoque` y se apaga con `desenfoque: false`.
- textura.mjs tiene ahora piezas de luz y vida que se mueven solas:
  - rayos de luz, resplandor, humo, pájaros, polvo y salpicaduras;
  - `niebla` puede moverse (`vel`).
- Objetos nuevos:
  - palacio: alfombra, plantas en urnas, mesa con jarra, lámparas colgantes, escudo con lanzas, fresco y jarrón delante;
  - mapa: barco, monstruo marino, rosa de los vientos, aldeas, fuertes en el Rin y borde;
  - campamento: torres con banderas, olla con humo, escudos apilados, cubo y pájaros;
  - bosque: tronco caído, rocas con musgo, helechos, lianas, rayos de luz y niebla en movimiento;
  - archivo: telaraña, papeles en el suelo y polvo en el rayo de luz.
- Lección: en las tomas cerradas los personajes tapan el suelo, y lo que se pone ahí no se ve. El detalle que de verdad se nota va ARRIBA (rayos, niebla, lianas) o en las tomas abiertas.
- Lección: los objetos nuevos pueden tapar lo que la voz nombra (un helecho tapaba el águila): revisar las fotos de cada toma.
- Grabar cuesta: unos 170 s para 50 s de video. El archivo pesa unos 60 MB; para el móvil se hace una copia comprimida (crf 26, unos 21 MB).

## Final Fantasy X (short v1, aprobado)
- Primer video de videojuego: Pixel sustituye a Chispa. Habla 2 veces y además dice el CTA antes de la última frase.
- El encuadre vertical solo ve ~1.070 px de los 3.400 del lugar. Los letreros anchos (FINAL FANTASY X) hay que escribirlos en varias líneas. Las multitudes (estatuas de la plaza) se enseñan con un barrido lateral (`desde: 'izq', mira: 'der', mov: 'deslizar'`).
- Las caras no deben quedar a la altura de los subtítulos (~66 % de la pantalla). Cuando hay grupos se baja la cámara con `dy` negativo para que las cabezas queden por debajo.
- Para que un personaje salga delante de otros hay que darle más `y` (se dibujan de arriba abajo). En el CTA, Pixel quedaba detrás del sacerdote hasta que se movió a un hueco.
- Novedades del motor:
  - `color` por palabra en las letras;
  - `glitch` en `anim` (lo usa Pixel);
  - el efecto `bit8` en musica.py.
- Las tomas se escriben con el segundo en que TERMINAN (`toma(fin, {...})`), y la duración se calcula sola. Así es más difícil equivocarse con la suma.
- Lo que quedó flojo:
  - en "volvía" los ojos del monstruo aún están apagados (se ponen rojos 1 s después);
  - el brazo de Pixel no apunta al botón (lo hace la flecha).
- Grabar: unos 59 MB. Para el móvil: `-b:v 3400k`, 25,8 MB.

## Scorpion (short v1, aprobado)
- Segundo video de videojuego. Todo de diseño propio: `personajes/scorpion.mjs` (ninjas con capucha y máscara que tapan la boca; el espectro con ojos blancos y llamas; vista de espaldas con `espalda: true`; siluetas negras para el gancho) y `lugares/scorpion.mjs` (duelo fuego/hielo, cartel, recreativa, casa japonesa normal/ruinas/en llamas, bambú helado, portal de fuego, arena, guarida verde).
- Un mismo lugar puede usarse con varios nombres (`sombrasA`, `sombrasB`…): así cada toma tiene solo sus personajes y no aparecen los de otra escena.
- **`textLength` no funciona al grabar** (el programa que convierte el SVG en imagen lo ignora): los letreros anchos se ajustan bajando el tamaño de letra. MORTAL KOMBAT cupo con letra 178.
- Dos personajes juntos en vertical: a más de ~600 unidades de distancia se cortan por los lados. Se acercan antes de grabar.
- Las caras caían a la altura de los subtítulos en tomas abiertas: se arregla con `dy` positivo (la cámara mira más abajo y los personajes suben).
- Voz: dos partes cortaban la última palabra (−15 dB al final); se regeneraron hasta bajar de −40 dB. Whisper juntó la primera frase en 0,4 s: se repartió a mano.
- `herramientas/hoja_fotos.mjs` junta las fotos de todas las tomas en una o dos hojas para revisarlas de un vistazo.
- Medidas: 57,6 s · 19,8 cortes/min · 28,2 cambios/min (algo bajo) · toma más larga 4,8 s · brillo 99,5 (un poco oscuro: casi todo pasa de noche o en sombras).
- Lo que quedó flojo: Scorpion aparece de golpe en el portal (no camina); MISIÓN COMPLETADA al romperse mezcla los trozos de las dos líneas; el subtítulo pisa un poco las espadas del cartel.
- Grabar: 205 s para 57,6 s de video; 50 MB. Móvil con `-b:v 3400k`: 25,4 MB.

## Minecraft · pack.png (short v2, aprobado)
- Primer video **solo con narrador** (sin Pixel). La voz se graba en **una sola toma** y se le quitan las pausas largas con `herramientas/quitar_pausas.py` (cada pausa queda en 0,14 s). Al pegar varias partes la voz cambiaba de tono.
- Todo de diseño propio, nada oficial de Minecraft: `personajes/packpng.mjs` (youtuber con cámara y voluntarios con portátil) y `lugares/packpng.mjs` (paisaje de bloques, lista de mundos inventada, calendario, semilla que brota, sala de computadoras, monitor, plano de reconstrucción y comparación).
- **v1 rechazada:** se veía como un video horizontal recortado. Los dibujos estaban hechos a lo ancho y en vertical se cortaban por los lados (la lista, los números, las filas de bloques y el recuadro de la nube). En la v2 se estrechó todo a unos 900 de ancho y se alejó la cámara. Ahora es regla (sección 6 y lista de revisión).
- Los números largos (19 cifras) necesitan letra de 86 o menos para caber en el monitor.
- Los personajes en la sala van a `y: 1520` para que los subtítulos no les tapen la cara.
- Grabar: 407 s para 66 s a 60 fps; 75 MB. Copia móvil con `-b:v 3400k`: 29 MB.
- Lo que quedó flojo: las tomas de la lista y del monitor se mueven menos que las del paisaje; el cartel de MISIÓN queda pegado al borde derecho.

## Zelda (primer short en Blender, diciembre de 2026)
- Blender sin ventana (`--background`) renderiza 1.665 cuadros en unos 12 minutos y no se corta como la conexión en vivo.
- Las letras, letreros y sonidos se reutilizan: `escenas2d/zelda.mjs` pone los cuadros de Blender como imagen de fondo.
- Los brazos y curvas con contorno deben ser mallas; si no, al girar el personaje salen manchas negras.
- Un objeto en la mano (ocarina) va **debajo de la boca** para no tapar la cara.
- Medidas v1: 20 cortes (22 por minuto), 29 cambios por minuto, toma más larga 4,8 s.
- Pendiente de mejorar: personajes pequeños en algunas tomas abiertas; caminan poco.

## GTA Trilogy (Blender, serie «Lanzamientos desastrosos») — v1 aprobada

- Solo narrador. 57 s, 21 tomas, voz con el modelo gratis de Fish (la clave de la sesión estaba caducada: sirvió la guardada en Windows).
- Medidas v1: 19 cortes (20/min), 27 cambios de imagen por minuto (meta 30–42), brillo 148 (meta 100–140), volumen −17,2 dB.
- Las letras van a un 66 % de la altura: al encuadrar cada toma hay que calcular que **no tapen caras** (subir o bajar el punto al que mira la cámara).
- Un letrero de pantalla (arriba) y un letrero 3D de la escena se pisan: en esas tomas se quita uno de los dos.
- En Blender, algo cercano a la cámara se ve enorme y se corta: el público de primer plano se acerca más al centro.

## Poppy Playtime · el amigo hecho de 3 niños (Blender, terror, 60 fps) — v1 aprobado
- Primer video de **terror puro** (pedido del dueño): sin cabeza blanca, paleta verde azulado + magenta y negros profundos. Todo sale de Blender: `motor3d/poppy.py` (10 colecciones, 31 tomas con marcadores de cámara, letras en una escena «Letras» ortográfica sumada en el compositor, voz en el Video Sequencer).
- Voz «Rico anime puech» con el modelo gratis de Fish: 45,4 s (el guion estimaba 55 s). No se alargó sin permiso.
- **Blender 5.3:** cada shape key nueva **empieza en 1**, no en 0. Si no se pone a 0, todas las caras se mezclan (la mascota salía triste y con la boca en forma de ojo). Se usa `clave_nueva()`.
- **Vertical:** en un plano de 22 mm el ancho que se ve es la mitad del alto. Tres luces puestas en fila horizontal quedaban fuera del cuadro: en vertical se apilan **de arriba abajo**.
- Una luz detrás de una pared no entra por una «ventana» pintada: la sala salía negra. Hace falta una luz de área dentro.
- Lo que se pega a un hueso (grietas, objetos) se crea **antes** de mover el personaje; si no, queda corrido a un lado.
- Pedido del dueño: brillo bajo a propósito (terror), pero la piel tiene que verse como piel: la luz principal de las caras va casi blanca, el color va en el contorno y el fondo.
- Render: unos 3,3 s por cuadro (Eevee 64 muestras, niebla volumétrica, motion blur). Los cuadros se guardan en PNG para poder seguir si se corta, y después ffmpeg los une con la voz.
- **v1 aprobado** tal como salió: 45,6 s, 2.736 cuadros en unas 2 h 20 min. El dueño lo aceptó sin música ni efectos de sonido.
- Defecto que quedó: el plano de la cuba de masa en sepia (20,5–23 s) sale quemado de luz y tan cerca que parece papel doblado. En un flashback sepia se baja la luz y la cámara se aleja para que se vea la máquina entera; hay que revisarlo en las fotos antes del render final.

## Mokap (primer video en Hyperframes, HTML a video)
- Proyecto en `hyperframes/mokap/`: `index.html` + `actor.js` (rig con articulaciones), `gancho.js`, `resto.js`, `datos.js`.
- Render en CPU: `npx --no-install hyperframes render hyperframes/mokap --fps 60 --quality high --no-browser-gpu --output <ruta completa>.mp4`. Revisar: `hyperframes lint` y `hyperframes snapshot --at 1,2,3`.
- GSAP copiado al proyecto (no depende de internet). Escenas ocultas con `visibility`, no con `display`.
- Ocultar SIEMPRE el último grupo de subtítulos de cada bloque (se quedaba pegado).
- Un `<svg>` anidado hereda `overflow: visible`: para recortar hay que poner `style="overflow:hidden"`.
- Volumen: voz 0.58, efectos 0.27, música 0.13 da una media de unos −16 dB.

## Brawl Stars · los niños perdidos de Starr Park (Hyperframes, 60 fps)
- Comprobar datos: el plan decía «casi todos son huérfanos… y es canon» y era falso. Se vio el video del inversor (copia de fans) cuadro a cuadro con el navegador; Fandom no deja leerse automáticamente (402).
- Al dueño no le gustó el primer final: se le dieron 3 finales a elegir. Pidió alargar a 55–60 s: se añadieron frases comprobadas y se aceleró la voz un 1,5 %.
- La voz gratis de Fish cambia de tono entre frases (el dueño oyó «otra voz»): se graban 3 tomas y se elige la más pareja midiendo el tono cada 2 s.
- Personajes con el molde de `motor2d/personajes/` usados en Hyperframes: `preparar.py` los junta con esbuild en `personajes.js` (global `PJ`) y se redibujan en cada cuadro desde la línea de tiempo.
- El barrido de los cortes se quedaba pegado encima de todo: ocultarlo con `visibility` antes y después de cada pasada.
- Pedido del dueño: **el render final se hace con Opus** (se para y se espera el cambio).

## Sonic.exe · el creepypasta que se volvió juego (Hyperframes + three.js, estilo Ricks Clips, 60 fps) — v1 aprobado
- Primer video al **estilo Ricks Clips** (regla 18): mundo 3D con personajes 2D, cámara sin cortes, una palabra a la vez, sin «síguenos». El dueño pidió hacerlo **en Hyperframes, no en Blender**: el 3D sale de three.js dentro de la página.
- Guion nuevo: empieza con el hecho raro (Tom recibe el CD con «destrúyelo»), sigue con «Verás,» y termina en el giro que vuelve al principio (el disco que había que destruir acabó copiado en muchos juegos).
- **En vertical la lente tiene que ir ancha (55–72°).** Con 30–46° el dueño lo vio «en formato de PC»: cada toma llenaba la pantalla con un solo objeto. Para acercarse, se mueve la cámara.
- La cámara se calcula en cada cuadro desde la tabla `TOMAS`; con tweens de GSAP, al saltar a un segundo suelto la cámara salía en otro lugar.
- Personajes 2D sobre el 3D: se proyecta el punto de los pies y el de la cabeza para sacar el tamaño. Hay que **ocultar a quien queda detrás de la cámara**; si no, aparece una cabeza gigante en el borde.
- Dos palabras con el mismo tiempo («a internet») dejaban la primera pegada en pantalla hasta el final: cada palabra empieza al menos 0,06 s después de la anterior.
- Revisar que la cámara no quede dentro de un objeto (una palmera, el rizo delante del letrero del cielo).
- Render: 62 s a 60 fps en unos 13 minutos (GPU por software). Volumen medio −18,3 dB.

## Oppenheimer · parte 2 (v1, diciembre de 2026)
- Mismo estilo que la parte 1 (motor 2D, solo narrador). Voz a pedido del dueño: Fish "voz de locutor" `3f45a7fd7a614655a61eb7027b955783` con `s2.1-pro-free` (la cuenta no tenía saldo).
- Nuevos: `personajes/oppenheimer2.mjs` y `lugares/oppenheimer2.mjs` (expediente, desfile, junta, calle, audiencia, veredicto, pasillo, oficina).
- Las letras caen a ~65 % del alto: las caras y los textos de los dibujos tienen que quedar encima o debajo de esa franja (se ajusta con `dy` o con la `y` del personaje).
- El destello de `desierto({ luz })` deja la pantalla casi blanca ~1 s: si no es a propósito, `luz` se pone antes de que empiece la toma.
- La prueba de estilo «maqueta» (`hyperframes/maqueta_prueba`) se mostró y el dueño prefirió seguir con el estilo de siempre.
- Medidas: 56,8 s · 21 tomas · 60 fps · audio −17,7 dB de media y −2,2 de pico · 62 MB; copia móvil 25 MB. Grabar tardó 385 s.
- Quedó flojo: el calendario de semanas se corta arriba en una toma y el sello RETIRADO queda un momento detrás de las letras.

## MigajasGaming · Video 1, Shorts de fotos (Remotion, vertical 30 fps) — 3 Shorts terminados
- Canal distinto: documental con fotos reales, no dibujos. De REGLAS.md solo aplican voz (3) y música (4). Todo está en `remotion/migajas/` (`preparar.py` + `Short.jsx`).
- Voz Adam (`9deec9a0…`) con `s2.1-pro-free`: con el texto entero **balbucea**; hay que grabar **párrafo a párrafo** y oír cada uno con Whisper. A velocidad 0,86 el dueño la oyó robótica: **velocidad 1.0 y pausas naturales**.
- **La voz leyó la coma de "E.T.," como la palabra "coma".** Mi revisión la dejó pasar porque solo contaba fallos de 3 palabras o más. Ahora busco palabras sueltas como «coma» y «punto», y a la voz le paso «E.T. El juego» (el guion no cambia).
- Los Shorts se atan a **posiciones de palabra** del guion, no a segundos: así sobreviven a que se regrabe un párrafo.
- Gancho visual: la primera foto entra de golpe (zoom 1,35→1) con un sello («¿LEYENDA?»). El desierto no enganchaba; la consola Atari sí.
- Fotos horizontales: llenan el ancho y se pasean despacio. Las que tienen texto (periódico, mapa, titulares) **se recortan a lo que se lee**: el titular, Alamogordo y El Paso. Las capturas con un crédito pegado abajo se recortan, porque el crédito ya va debajo de la foto.
- Cierre: **no mandar al video largo mientras no esté publicado.** El Short 1 (v6, aprobado) cierra con «¿Y dónde están los 700.000 que faltan? Te leo en los comentarios», en voz y en un sello, y corta en seco.
- **No cortar palabras:** el alineado marca el fin de la palabra antes de tiempo. Cada trozo de voz suena hasta la palabra siguiente (máx. 0,6 s) con un fundido de 15 ms; se comprueba transcribiendo el audio final.
- **Shorts de 45–50 s:** los guiones largos (80 s) no sirven para Shorts. Polybius y Nintendo se reescribieron a ~105–125 palabras y se grabaron frase a frase con Adam (45 s y 48 s). Antes de grabar se revisan los datos: la revisión externa traía fechas falsas (1984, «ese mismo año», «Nintendo la presentó»).
- Cada Short funciona solo: nada de «parte 2» ni «está en el canal»; cierra con una pregunta, y Polybius y Nintendo terminan en la misma imagen con la que empiezan.
- Sello rojo: derecho (sin inclinar) y justo debajo del título (top 268). Un sello se quita cuando entra el siguiente. El aviso de IA va abajo a la izquierda, algo transparente.
- El dueño eligió la edición del **v3** del Short 1 (abre con la consola Atari, periódico y mapa enteros).
- Drive: el conector solo sube archivos de ~7 MB y Chrome 10 MB; los videos finales los sube el dueño arrastrándolos.

## MigajasGaming · Video 1, video largo (Remotion, 1920x1080 30 fps) — en partes
- Se arma por partes para revisar mejor: `parte1` (gancho + E.T. + crash + excavación, 2:58, aprobada) y `parte2` (Polybius + Nintendo + cierre, 3:26). Componente `remotion/migajas/Largo.jsx`; configuración en `preparar.py`, con fotos y sellos por número de palabra (`'@387'`).
- Gancho v5 aprobado: en «treinta y un años después» un contador gira de 1983 a 2013 y el **2014 sale una sola vez, ya en rojo** con destello y golpe (el dueño pidió quitar el 2014 blanco). Sello `'CUENTA desde hasta seg [rótulo]'`; también sirve para «de 100 a 400 juegos».
- Sin subtítulos quemados (van en .srt para YouTube). En pantalla solo cifras, nombres y fuentes. Un sello no se pone encima de un rótulo obligatorio («Juego real…»): si choca, se quita el sello.
- Gráficos propios en `assets/migajas_video1/graficos/crear_graficos.py`: barras del crash con «CASI −97 %», pérdidas de Atari, y los mensajes de Google Groups con nombre y foto tapados en gris y sin la franja negra.
- El render 1080p de cada parte pesa ~175 MB (más que el límite de 100 MB de GitHub): a GitHub va la copia de 720p.
