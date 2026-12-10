# REGLAS — cómo se hace TODO en este proyecto

Este archivo es la ley. Cada video (short o largo) se hace **siguiendo estas reglas al pie de la letra**.
Si una regla cambia, se cambia AQUÍ primero y después en el código.
Base: lo medido en Historically (`investigacion/hoja_de_reglas.md`), lo aprendido (`aprendizaje/LEEME.md`)
y lo que el dueño del canal aprobó o pidió cambiar. Lo aprobado como **nivel mínimo** es el short
`salidas/teutoburgo_short_v3.mp4` (escena `escenas2d/teutoburgo_short.mjs`).

---

## 0. Forma de trabajar con el dueño del canal
1. Todo se habla en **español sencillo**. El dueño no sabe diseñar: en cada decisión se **recomienda UNA opción** (la primera) y se explica en una línea por qué.
2. **Paso a paso:** no se avanza al siguiente paso sin su "sí" (luz verde).
3. Siempre se le **enseña** el resultado: fotos de las tomas, una imagen de **antes y después** y el video (copia `_movil.mp4` de menos de 30 MB para que le llegue al teléfono).
4. Se dice con honestidad **qué salió mal o qué falta**, aunque haya dicho que le gusta.
5. Nada se instala, se publica ni se sube sin preguntarle primero.
6. **Al empezar una sesión nueva, lo primero es preguntar qué modelo se va a usar.** Si el modelo puesto es Opus, se pregunta: "¿Seguimos con Opus o usamos Sonnet?" y se espera su respuesta antes de hacer nada más. Si el modelo puesto es Sonnet, no hace falta preguntar, pero **antes de renderizar el video completo se para y se espera a que cambie a Opus** (pedido del dueño, Brawl Stars).

## 1. Orden de trabajo (siempre el mismo)
| # | Paso | Sale | Quién aprueba |
|---|---|---|---|
| 1 | Historia y guion | `historias/<tema>.md` | dueño |
| 2 | Voz | `assets/<tema>/*.mp3` + `*_tiempos.json` | — |
| 3 | Lista "palabra → qué se ve" | tabla dentro del guion | — |
| 4 | Personajes y lugares que falten | `motor2d/personajes/`, `motor2d/lugares/` | dueño (hoja de personajes) |
| 5 | Escena: plan de cámara, letras, chistes, sonidos | `escenas2d/<tema>.mjs` | — |
| 6 | **Fotos de cada toma** y corrección | `aprendizaje/<tema>/` | Claude revisa |
| 7 | Grabar + medir | `salidas/<tema>.mp4` + medidas | — |
| 8 | Enseñar antes/después | imagen + video | dueño |
| 9 | Anotar lo aprendido y guardar en GitHub | `aprendizaje/LEEME.md`, commit | — |

---

## 2. Historia y guion
1. **Duración:** short **45–60 s** (máximo 95 s). Vertical 9:16.
2. **Primera frase = gancho:** una escena o un hecho raro, **sin presentación** ("¡Varo, devuélveme mis legiones!"). Nada de "hola", "hoy les cuento".
3. **Un protagonista** que "vive" la historia, y **Chispa** (personaje de la casa) que comenta 1–2 veces con una pregunta corta ("¿Qué pasó?", "¿Qué podría salir mal?").
   - **En los videos de videojuegos, Chispa no sale: la sustituye PIXEL** (ficha en la regla 5.11). En los de historia sigue Chispa.
   - **Si el dueño dice que Pixel no sale** (pack.png, Zelda y toda la serie «Lanzamientos desastrosos»), va solo el narrador y él dice el «Síguenos» antes de la última frase.
   - Pixel: **1–2 intervenciones**, frases de **8 palabras como máximo**, lenguaje gamer natural (jefe final, reiniciar, partida, nerfeo, lag, speedrun). **Nunca explica la historia:** solo pregunta o reacciona, y el narrador responde. Curioso y bromista, nunca cruel. Aparte de esas 1–2, Pixel puede decir **el CTA** ("Síguenos para más…") justo antes de la última frase del narrador: delante de un lugar del video, señalando el botón de suscribirse sin taparlo, con el letrero SÍGUENOS en cian (aprobado en Final Fantasy X).
4. **Un chiste o sorpresa cada 5–10 s.** Un contador o reloj que avanza (años, días, soldados) si la historia lo permite.
5. **Final con remate fuerte** en la última frase. Si se puede, que **enlace con el principio** (bucle). Sin "mira mi otro video".
6. **Verdad:**
   - Las historias reales se comprueban; lo dudoso se dice como dudoso ("según el historiador Suetonio…").
   - Las cifras se redondean con "unos".
   - **Nunca** se inventa una frase entre comillas de alguien real.
   - Una historia inventada o leyenda **se dice que lo es**, en la voz y en la descripción.
7. Temas sensibles (muertes, suicidio, guerra): se cuentan **sin mostrar el acto**. Se muestra la consecuencia (casco en el suelo, fundido a negro).
8. El guion se guarda en `historias/<tema>.md` con:
   - una **tabla de 2 columnas**: lo que dice la voz y lo que se ve;
   - la lista de datos comprobados y sus fuentes;
   - lo que se cambió y por qué.
9. Los números se escriben **en palabras** en el texto para la voz (`*_tts.txt`: "nueve", "veinte mil") y **en cifras** en el texto de las letras (`*_guion.txt`: "9.", "20.000").

## 3. Voz (audio hablado)
1. **Narrador:** voz Fish Audio **"Esqueleto voz"**, id `a335d470fff248e8890dce6550a2874b`.
2. **Voz de personaje** (un grito, una frase): otra voz de Fish. Por ejemplo, Anthony Mora `53042fcee6b84e138e72db017d9e50a6` para Augusto. Para gritar, el texto empieza con `(shouting)`. Chispa usa la voz del narrador. **Pixel** usa la voz del narrador **más aguda y con un efecto digital ligero** (ffmpeg: subir el tono ~4 semitonos con `asetrate`+`atempo` sin cambiar la velocidad, y un `acrusher` suave), para que se distinga claramente del narrador.
3. Comando: `python -I herramientas/voz_fish.py <id> <texto_tts.txt> <salida.mp3>`.
   - Si Fish responde **402 (sin saldo)**, se pregunta al dueño; con su permiso se añade el modelo gratis al final: `... <salida.mp3> s2.1-pro-free` (usado en Zelda).
   - La clave se lee de la variable `FISH_API_KEY`.
   - **Nunca se escribe la clave en un archivo.**
4. Tiempos de cada palabra: `python -I herramientas/tiempos_palabras.py <voz.mp3> <guion.txt> <tiempos.json>`. **Todo el video se ata a estos tiempos.**
5. Ritmo objetivo: **3–3.9 palabras/s** (el canal). Ahora vamos a ~2.3: es aceptable, pero no más lento. **Sin pausas largas** (el dueño las siente): ningún silencio de más de **0,25 s**. Si solo habla el narrador, se graba **de corrido en una sola toma** (no por trozos pegados) y luego se acortan las pausas: `python -I herramientas/quitar_pausas.py <toma.mp3> <voz.wav>` (deja cada pausa en 0,14 s).
6. La voz se monta en un solo archivo con ffmpeg (`adelay` para colocar cada parte). El grito lleva eco (`aecho`).
7. Volumen final: media cerca de **−17 dB**, pico máximo **−0.5 dB** (lo hace `grabar.mjs` con limitador).

## 4. Música y efectos de sonido
1. Se hacen con código (`herramientas/musica.py`): **sin derechos de autor de nadie**.
2. **"Swish" en cada corte de toma.** Es automático en `grabar.mjs`, 0.12 s antes del corte.
3. La música **baja sola cuando habla la voz** (sidechain).
4. La música se **calla** (`silencio`) en:
   - el gancho del inicio;
   - el momento de giro dramático (en Teutoburgo, "Lluvia. Barro.");
   - la última frase.
5. En suspenso, la música va en modo `tenso`.
6. Sonido para cada cosa que pasa en pantalla:

   | En pantalla | Efecto |
   |---|---|
   | golpe, impacto, tachón, sello | `golpe` |
   | lluvia | `lluvia` (con `dura`) |
   | rayo | `trueno` |
   | batalla | `espadas` |
   | puerta | `portazo` |
   | campana | `campana` |
   | caída o vuelo | `vuelo` |
   | explosión | `explosion` |
   | subir escaleras | `pasos` |
   | Pixel aparece o desaparece | `bit8` (sonido corto de 8 bits) |
7. Los efectos van en `cfg.efectos` de la escena: `{ tipo, t, dura?, vol? }`.

## 5. Personajes
1. **Molde único:** `motor2d/personajes/base.mjs` → `crearPersonaje({...})`. Todos los personajes salen de ahí.
2. **Forma:**
   - cabeza redonda **blanca** (radio 95) y cuerpo pequeño;
   - **contorno negro grueso** (`T = '#1b1b1f'`, 5–8 px);
   - ojos de punto y cara muy expresiva.
3. **Se reconocen por la ropa y el pelo,** nunca por la cara:
   - corona de laurel (Augusto);
   - casco con penacho (legionario);
   - pelo rubio largo (Arminio);
   - rayo en la cabeza y lentes (Chispa).
4. Cada personaje tiene **algo que solo tiene él** (un objeto en la mano, un accesorio).
5. **Sombras siempre activas:** `sombras: true` (sombra pintada en ropa y cabeza).
6. **Caras disponibles** (`caras.mjs`): `normal, sorpresa, feliz, susto, enojo, pensando, dormido, triste, malvado`. Si hace falta otra, se añade allí para todos.
7. **Poses** (`base.mjs` POSES): `normal, brazos, arriba, senala, senalaIzq, encoge, pensar, susto, explica, grita, golpea, marcha`. También vale una pose a medida `{ izq:{a,l}, der:{a,l} }`.
8. **Los personajes se mueven siempre.** Nunca están quietos como estatuas:
   - respiran, parpadean y mueven la boca al hablar (`habla: [[ini, fin]]`, sincronizado con la voz);
   - **reaccionan** al momento: salto de susto, cabeza que tiembla al gritar, inclinarse al golpear;
   - caminan o marchan con `anim` (`paso`, `salto`, `dx`);
   - las multitudes (ejércitos) no son clones: `n` cambia bigote, barba, pelo y color.
9. Objetos en la mano: `mano(e, lado, ang)` con `rotate(-ang)` para que queden derechos.
10. Personaje nuevo:
    - se dibuja en `motor2d/personajes/<grupo>.mjs`;
    - se revisa con `node herramientas/ver_personajes2d.mjs salida.png modulo.mjs:export ... --combos cara/pose,...`;
    - se comprueba que la **boca se vea** (barbas y cascos no la tapan) y que los accesorios **toquen** la cabeza (nada flotando).
11. **PIXEL** (`motor2d/personajes/pixel.mjs`), el personaje de la casa en los **videos de videojuegos**:
    - **cabeza redonda blanca como los demás personajes** (radio 95) y un **cuerpecito cuadrado hecho de píxeles**; **flota** (no tiene piernas, sombra en el suelo);
    - dos **ojos grandes de píxel**, **antena corta** con punta morada y **bracitos finos**;
    - colores **cian y morado**, borde negro grueso y un **brillo suave** alrededor; mismo estilo plano y textura del canal;
    - **diseño propio:** no se parece a ningún personaje conocido de videojuegos;
    - **entra y sale con glitch** corto (parpadeo y franjas de píxeles desplazadas: estado `glitch` 0→1) y el sonido `bit8`;
    - caras: `normal, feliz, sorpresa, pensando, susto, malvado`; poses: `normal, arriba, senala, encoge, pensar`.

## 6. Lugares (escenarios)
1. **Tamaño:** escenario **ancho de 3400 × 1920** unidades, para recortar en vertical y en horizontal.
   - **Pedido del dueño:** el Short es **vertical**. Todo lo importante (listas, números, letreros, recuadros, filas de bloques) se dibuja dentro de una franja de unos **900 de ancho** alrededor de lo que mira la cámara. Si se dibuja a lo ancho, en el video queda cortado por los lados y parece un video horizontal recortado.
2. **Capas con paralaje:**

   | Capa | Factor | Qué lleva |
   |---|---|---|
   | `fondo` | p 0.6–0.85 | pared o cielo |
   | `medio` | p 1 | suelo y objetos |
   | `personajes` | p 1 | la escena coloca aquí a los personajes |
   | `frente` | p 1.3–1.35 | troncos, cortinas, plantas que enmarcan |
3. **Marcas con nombre** (`marcas: { puerta: {x, y, capa} }`) para todo lo que la voz pueda nombrar. La cámara solo mira marcas.
4. **Nivel mínimo de detalle (obligatorio, "que se vea pintado"):**
   - todo lugar se exporta con `texturizar(lugarBase, extra)` de `motor2d/textura.mjs`;
   - **manchas** (pintura irregular) y **trazos** (pinceladas) en paredes, suelos y cielo;
   - **vetas** en la madera, mármol en las columnas;
   - **hierba, piedras y hojas** en los suelos de exterior;
   - **muchos objetos:** mínimo 6–8 objetos propios del lugar (muebles, plantas, armas, cajas, lámparas, cuadros);
   - **luz:** `rayos` de luz en diagonal y `resplandor` en cada antorcha, lámpara o fuego;
   - **vida que se mueve sola:** `humo`, `niebla` (con `vel`), `pajaros`, `polvo`, `salpicaduras` de lluvia, banderas al viento, llamas que parpadean;
   - **niebla entre capas** en exteriores, para dar profundidad.
5. **Dónde se pone el detalle:** en las tomas cerradas los personajes tapan el suelo. El detalle que se tiene que notar va **arriba** (rayos, lianas, lámparas, niebla) o en las tomas abiertas.
6. **Nada tapa lo que la voz nombra** (en Teutoburgo, un helecho tapaba el águila). Lo que tiene que verse va en la capa de delante.
7. **Mapas:** estilo pergamino antiguo, con manchas, borde decorado, rosa de los vientos, barco, monstruo marino y aldeas. Los rótulos se ven **enteros** cuando se nombran. Las rutas son flechas rojas discontinuas que **crecen** mientras se cuenta.
8. Lugares hechos (se reutilizan):
   - `archivo` (casa de Chispa);
   - `palacio`, `mapaGermania`, `camino` (en `roma.mjs`);
   - `campamento`, `bosqueOscuro` (en `teutoburgo.mjs`).

## 7. Luz
1. Ambientes (`luz.mjs`): `dia, atardecer, noche, interior, calido, pergamino, nublado, tormenta, susto`. Se elige uno **por toma** (`toma.luz`).
2. **Más oscuro y cálido que plano:** se usa viñeta y la luz con volumen (arriba más clara, abajo más oscura).
3. Brillo medio del video: **100–140** (el canal: 122–137). Solo un tramo de tormenta o susto puede bajar de ahí.
4. **Grano de papel** encima de todo: automático en `grabar.mjs`; `grano: 0` lo apaga. **No se apaga** en los videos finales.
5. **Profundidad (desenfoque):** automático. Capas lejanas a 2.2 px, capas muy cercanas a 5 px. Se ajusta con `capa.desenfoque`.
6. Rayo o relámpago: destello blanco de 0.35 s en `encima`, junto con el sonido `trueno`.

## 8. Cámara y tomas
1. **"Se ve lo que se dice"** (regla de oro):
   - cuando la voz nombra algo (persona, objeto, lugar, número, idea), **eso está en pantalla en esa palabra**;
   - antes de escribir el plan se hace la lista de palabras importantes con su segundo exacto;
   - las ideas abstractas también se muestran: "guerra" → batalla; "rebelión" → globo con fuego; "meses" → calendario que pasa hojas.
2. **Corte seco entre tomas** y, **dentro de cada toma, un cambio lento**:
   - zoom lento con `altoDesde → alto`;
   - deslizar de una marca a otra con `mov: 'deslizar', desde`;
   - acercar o alejar suave (`fuerza` 0.06–0.16).
3. **Cámara calmada:** nada de vuelos rápidos. Movimientos cortos y suaves. Varias frases sobre el mismo sitio van en **una sola toma**.
4. **Ritmo** (se mide con `herramientas/medir_videos.py`):
   - cortes duros: **15–24 por minuto**;
   - cambios de imagen (cortes + cambios dentro de la toma): **30–42 por minuto**;
   - toma más larga: hasta 6 s.
5. **Tamaños de plano** (`alto` = cuánto escenario se ve de arriba abajo):

   | Plano | `alto` |
   |---|---|
   | cara | 560–700 |
   | dos personajes | 900–1100 |
   | lugar entero | 1500–1950 |

   Hay que poner **muchos primeros planos** de caras y de objetos.
6. **Temblor:**
   - solo en el impacto (`golpes: [t, ...]`);
   - `sacudida` en batallas;
   - `golpe: true` (zoom rápido al empezar) para remarcar una palabra.
7. **Cámara torcida** (`giro` de ±3 a ±5°): solo en momentos de tensión.
8. Una toma empieza unos **0.15 s antes** de la palabra que muestra.

## 9. Letras (subtítulos)
1. Salen solas de los tiempos de la voz (`letras.mjs`): **1–3 palabras por grupo**, **MAYÚSCULAS blancas** con borde negro y centradas un poco abajo (66 % de la altura en vertical).
2. **Palabra clave en rojo** (`#ff3b30`), más grande y con un "pop". Se elige 1 por frase (`CLAVES`): nombres, números, la palabra del chiste.
3. **Las frases de Pixel van en cian** (`#2fd6ea`) en lugar de blanco, para que se sepa quién habla. En el código: cada palabra puede llevar `color` (ver `escenas2d/final_fantasy_x.mjs`).
4. Si un grupo no cabe a lo ancho, se encoge solo. **Ninguna letra se corta ni se tapa con un letrero.**

## 10. Chistes y letreros de pantalla (`encima`)
1. **Mínimo 3 por short**, estilo videojuego:
   - barra de vida ("DIGNIDAD" que baja con cada golpe);
   - contador ("DÍA 1·2·3", "0 → 20.000");
   - sello de año ("AÑO 9 d. C.");
   - calendario ("MES 1…6");
   - globo de diálogo ("¡REBELIÓN!");
   - tachón rojo (XVII, XVIII, XIX).
2. Entran con **pop** (escala 1.6 → 1 en 0.2–0.25 s) y van en la **parte de arriba** (10–20 % de la altura), para no chocar con las letras.
3. Un chiste **nunca se presenta como dato** ("DIGNIDAD" es broma; "20.000" es dato).
4. Lluvia y efectos de pantalla completa también van en `encima`.

## 11. Revisión antes de grabar (lista obligatoria)
- [ ] Hay **una foto por toma** (`grabar.mjs ... --fotos t1,t2,...`), revisada en una hoja.
- [ ] En cada palabra importante se ve lo que se dice, **entero** (rótulos, caras, objetos).
- [ ] Ninguna letra ni letrero se corta o se pisa con otro.
- [ ] Nada importante se sale por los lados del vertical (si se corta, se estrecha el dibujo o se aleja la cámara).
- [ ] Nada flota (cascos, coronas, penachos) y las bocas se ven.
- [ ] Las tomas suman exactamente la duración (`dura`) y la voz termina antes del final.
- [ ] La música se calla donde toca y cada impacto tiene su sonido.
- [ ] Ningún objeto tapa lo que se nombra.

## 12. Grabar y entregar
1. Grabar: `node motor2d/grabar.mjs escenas2d/<tema>.mjs short salidas/<tema>.mp4`. Con `largo` sale la versión horizontal.
2. Medir: copiar el video a una carpeta y correr `python -I herramientas/medir_videos.py <carpeta> <salida.json>`. Se compara con los rangos de las reglas 7 y 8.
3. Copia para el teléfono: `ffmpeg -i <video>.mp4 -c:v libx264 -crf 26 -preset slow -c:a copy <video>_movil.mp4`, que debe pesar menos de 30 MB.
4. Se entrega:
   - el video;
   - la imagen de antes y después, o una hoja con 15 momentos;
   - en palabras sencillas: qué cambió, qué medidas salieron y qué falta.
5. Versiones: `_v2`, `_v3`… **Nunca se borra la versión anterior** hasta que el dueño apruebe la nueva.

## 12b. Textos para publicar (pedido del dueño, Brawl Stars)
Al terminar cada video se añade al final de `historias/<tema>.md` una sección **Publicación** con: 3 títulos (se recomienda uno), descripción para **YouTube Shorts**, **TikTok** y **Facebook**, palabras clave (etiquetas de YouTube) y el **prompt de la miniatura** (vertical 9:16, estilo del canal, sin personajes ni logos oficiales). Los textos no afirman nada que el video diga que es teoría. **Además se le mandan siempre por el chat**, completos y listos para copiar.

## 13. Guardar y subir a GitHub
1. Repositorio: `https://github.com/HenryAcevedo16/videos-claude`, rama `main`.
2. **Nunca se sube:**
   - videos de otros canales (`investigacion/videos/`);
   - archivos `.mp4`, **salvo** los videos finales aprobados y los clips del paquete de un video, cuando el dueño pide subirlos (Migajas Video 1). Se añaden con `git add -f`. Ojo: el repositorio es **público**;
   - `node_modules/`;
   - claves o `.env`.

   Todo eso ya está en `.gitignore`.
3. Los videos terminados se guardan fuera, en Google Drive o en un disco externo.
4. Se guarda (commit) al terminar cada paso aprobado, con un mensaje claro en español.

## 14. Archivos de referencia
| Qué | Dónde |
|---|---|
| Medidas del canal de referencia | `investigacion/hoja_de_reglas.md` |
| Lo aprendido, video a video | `aprendizaje/LEEME.md` |
| Cómo funciona el motor | `motor2d/LEEME.md` |
| Ejemplo aprobado completo | `escenas2d/teutoburgo_short.mjs` |
| Guion aprobado de ejemplo | `historias/teutoburgo.md` |

## 15. Videos en Blender (short de Zelda v1 aprobado, diciembre de 2026)
1. Mismo estilo del canal: cabeza blanca, contorno negro, color plano de 3 tonos con textura. Personajes: `motor3d/personajes.py`.
2. Un video = `motor3d/<tema>.py` (una función por toma, atada a los segundos de la voz) + `escenas2d/<tema>.mjs` (letras, letreros y sonido encima de los cuadros).
3. En esta PC Blender está en `E:\New Folder\blender.exe` (no está en el PATH) y la carpeta de salida se pasa **con la ruta completa**.
   Fotos de revisión: `blender --background --factory-startup --python motor3d/<tema>.py -- <carpeta> --fotos 1.0,5.2 --escala 30`. Sin `--fotos` renderiza todos los cuadros a 30 fps.
4. Grabar: `ZELDA_CUADROS=<carpeta> node motor2d/grabar.mjs escenas2d/zelda.mjs short salidas/zelda_v1.mp4 --fps 30`.
5. **Pedido del dueño:** que salga en pantalla **todo (o casi todo) lo que se menciona**.
6. Nada oficial del juego del que se habla: personajes, objetos y carátulas de diseño propio.

## 16. Videos de terror de videojuegos en Blender (pedido del dueño, Poppy Playtime, diciembre de 2026)
1. **Estilo terror puro** (no el de cabeza blanca): 3D estilizado oscuro, formas redondeadas, texturas de masa, metal oxidado, plástico y concreto. Paleta **verde azulado y magenta con negros profundos**. Luz principal de color + luz de contorno magenta + neones que parpadean.
2. **60 fps**, Eevee, 1080x1920. Todo sale de Blender: un solo script `motor3d/<tema>.py` (una colección por escena, cámara con claves Bezier y marcadores de cámara), letras en una escena aparte «Letras» (cámara ortográfica) sumada en el compositor, y el audio en el Video Sequencer. Compositor: bloom, aberración cromática en los sustos, **frame de impacto de 2 cuadros en blanco y negro** en cada golpe, viñeta y grano.
3. Voz de esta serie: Fish **«Rico anime puech»** `ad19d86e04b34fc0a6bfaddd78b35408`.
4. Se renderiza **primero solo el gancho** para que el dueño lo apruebe; después el resto.
5. Comando: `blender --background --factory-startup --python motor3d/poppy.py -- <salida.mp4 o carpeta> [--hasta seg] [--fotos 0,15,45] [--muestras 64] [--pct 100] [--blend ruta]`.

## 17. Videos en Hyperframes, HTML a video (short de Mokap v1 aprobado, diciembre de 2026)
1. Todo 2D: escenas en capas SVG con parallax, cámara continua dentro de cada escena y personajes con articulaciones. Todo lo mueve la línea de tiempo de GSAP (nada de relojes ni azar sin semilla).
2. Proyecto en `hyperframes/<tema>/`. **1080x1920 a 60 fps**, render con el procesador (`--no-browser-gpu`).
3. Orden: `python -I hyperframes/<tema>/preparar.py` (audios) → `npx --no-install hyperframes lint` → `snapshot --at ...` (fotos) → `render --fps 60 --quality high --no-browser-gpu --output <ruta completa>`.
4. Se renderiza **primero solo el gancho** para que el dueño lo apruebe; después el resto.
5. Estilo oscuro aprobado en Mokap (negro profundo, rojo y cian; brillo medio 48), por debajo del 100–140 de la regla 7.3. Vale cuando el dueño pide ese estilo.
6. Voz usada: Fish «Rico anime puech», modelo gratis `s2.1-pro-free`.

## 18. Estilo «Ricks Clips»: personajes 2D en un mundo 3D (pedido del dueño, diciembre de 2026, desde Sonic.exe; Brawl Stars se rehace así)
Base: `investigacion/hoja_de_reglas_ricksclips.md`. Esta regla manda sobre las anteriores cuando chocan.
1. **Mundo 3D de verdad en Hyperframes** (three.js dentro de la página; pedido del dueño: «es con hyperframe») (atardecer, cielos con nubes, desenfoque de fondo, brillo, colores muy saturados: naranjas y rojos contra azul). **Personajes 2D** de cabeza blanca (los de `motor2d/personajes/`), dibujados cuadro a cuadro y puestos en el mundo como planos que miran a la cámara. El personaje está **en el mismo lugar donde pasa el dato**.
2. **Cámara que nunca corta:** vuela y gira por el escenario; cambia de lugar o encuadre cada **3–4 s**. 6 de cada 10 momentos va suave; el resto, acercamientos, giros o caídas rápidas.
2b. **Lente ancha en vertical** (pedido del dueño, Sonic.exe: «hay partes que tienen mucho zoom»): en 9:16 la cámara ve poco a lo ancho, así que el campo de visión va entre **55° y 72°** y nunca se llena la pantalla con un solo objeto: siempre se ve el lugar alrededor. Para acercarse se mueve la cámara, no se cierra la lente.
3. **Letras: una palabra a la vez**, blanca en negrita con borde oscuro, abajo en el centro, al ritmo de la voz. Casi ningún otro texto en pantalla.
4. **Guion:** 60–67 s, **220–235 palabras**. La **primera frase es un hecho raro sobre el protagonista** (sin pregunta ni presentación), la segunda empieza con **«Verás,»** y explica. La **última frase es el giro** y el video **corta ahí**, con la imagen de remate. **Sin «síguenos» ni llamado a la acción** (reemplaza las reglas 2.3 y 2.5 en este estilo).
5. Lo inventado o dudoso se sigue diciendo como tal en la voz (regla 2.6).
6. **Cómo se arma** (ejemplo aprobado: `hyperframes/sonic_exe/mundo.js`, Sonic.exe v1): `entrada.mjs` junta three.js y los personajes en `libs.js`; cada lugar es un grupo 3D separado (a 100 unidades del otro) y solo se ve el lugar de la toma; la cámara sale de una tabla `TOMAS` (tiempo de la palabra, lugar, posición, a dónde mira, lente, tipo) calculada en cada cuadro, nunca con tweens; los personajes 2D se dibujan en SVG encima, en el punto 3D de sus pies proyectado a la pantalla. Para cambiar de lugar se usa un **barrido** (desenfoque y corrimiento de 0,3 s) o un **destello** blanco al entrar o salir de una pantalla. Render: unos 13 minutos para 62 s a 60 fps.

