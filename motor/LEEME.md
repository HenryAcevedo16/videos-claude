# El motor (explicado simple)

El motor arma cada video con **4 piezas separadas**. Cada una se puede cambiar sin tocar las otras.

| Pieza | Archivo | Qué hace | Para cambiarla |
|---|---|---|---|
| Personaje | `personajes/chispa.js` (molde en `personajes/base.js`) | Chispa plana 2D con 4 caras: normal, sorpresa, presumida, susto. Siempre mira a la cámara y "respira". | Un personaje nuevo = un archivo nuevo con su ropa y su rasgo único. |
| Lugar | `lugares/azotea.js` | La azotea, la ciudad y las torres de reloj, con **marcas** con nombre (`pie`, `torre`, `ciudad`, `catalejo`, `luces`). | Un lugar nuevo = un archivo nuevo con sus marcas. |
| Luz | `luz.js` | Cielo, niebla, sol y sombras. Ambientes: `atardecer`, `mediodia`, `noche`. | Elegir otro nombre o agregar un ambiente. |
| Cámara | `camara.js` | La pieza estrella. Recibe un **plan de tomas** y vuela de una a otra sin cortes. | Escribir otro plan. |

**Ayudante de texturas:** `texturas.js` dibuja baldosas, ladrillo, estuco, tejas, madera y piedra, sin descargar imágenes. Cualquier lugar puede usarlas con `materialTextura('ladrillo', { color, rep })`. La luz también pone nubes en el cielo.

`escena.js` junta las 4 piezas. `visor.html` sirve para verlas y probarlas.

## Movimientos de cámara disponibles
- `revelar`: mira algo lejano (la torre) y gira hasta encontrar a Chispa.
- `avance`: se acerca de lejos a cerca.
- `retroceso`: se aleja para mostrar dónde está.
- `orbita`: gira alrededor de Chispa.
- `caida`: baja desde el cielo.
- `cara`: primer plano de la cara.
- `detalle`: mira un objeto del lugar.
- `vuelo`: viaja desde un punto lejano hasta Chispa.
- `vaiven`: balanceo suave de lado a lado.

Cada toma dura unos 3.5 s (la cadencia de la hoja de reglas). En los últimos 0.7 s la cámara vuela hacia la siguiente toma: **nunca hay un corte brusco**.

## Un plan de ejemplo
```js
const plan = [
  { mov: 'revelar', dura: 3.5, desdeMirar: 'torre' },
  { mov: 'avance',  dura: 3.5, desde: 7, hasta: 3.8 },
  { mov: 'cara',    dura: 3.0 },
];
const caras = [{ desde: 0, cara: 'normal' }, { desde: 7, cara: 'sorpresa' }];
```

## Cómo verlo
1. Arranca el servidor en la carpeta del proyecto: `python -m http.server 5173`
2. Abre `http://localhost:5173/motor/visor.html`

`escena.render(t)` dibuja exactamente el segundo `t`. Sirve para grabar el video cuadro por cuadro más adelante.

## Piezas nuevas (escena de 15 s)
- `entre`: encuadra dos cosas a la vez (Chispa delante, la torre detrás).
- `vuelo` sin `inicio`: arranca donde terminó la toma anterior. Con `medio: [x,y,z]` hace una curva para no atravesar edificios.
- `personajes/extras.js`: ladrones (`ladron(colorGorro, id)`) y `guardia`. Se ponen en la escena con `extras: [{ id, personaje, marca, altura, caras }]`.
- La azotea ahora tiene **calle abajo**: banco, 4 tiendas con toldos y puertas, farolas. `eventos: { toldos: 10.6, puertas: 11.8 }` dice en qué segundo se abren los toldos y se cierran las puertas.
- `luz.js`: nuevo ambiente `dorada` (más claro, menos niebla). `crearEscena({ exposicion })` sube o baja la luz.
- `efectos.js`: `conBrillo()` da un resplandor suave solo a lo más brillante.
- `letras.js`: subtítulos palabra por palabra. Si no hay Montserrat usa Arial Black.

## Cómo hacer un video
1. Escribe el guion en `escenas/<nombre>/guion.txt`.
2. Voz: `python -I herramientas/voz_fish.py <voz> guion.txt voz.mp3` (lee FISH_API_KEY de tu sistema).
3. Tiempos de cada palabra: `python herramientas/tiempos_palabras.py voz.mp3 guion.txt palabras.json`.
4. Copia `reloj15_v2.html`, cambia el plan de cámara para que cada toma **enseñe lo que dice la voz**.
5. Graba: `npx hyperframes render -c ./archivo.html -o salidas/archivo.mp4 --quiet`

## Poses, música y "se ve lo que se dice" (v3)
- **Poses de brazos** (`personajes/base.js`, `POSES`): `normal`, `arriba` (sorpresa), `senala`, `jarras` (mano en la cintura), `explica`. Se ponen junto a la cara: `{ desde: 4.9, cara: 'presumida', pose: 'jarras' }`. Al cambiar, el personaje da un saltito.
- **Regla de oro del plan:** cada cosa que nombra la voz se ve en ese momento. La toma empieza ~0.15 s antes de la palabra (mira `palabras.json`). `transicion: 0.45` hace los cambios más ágiles.
- La azotea tiene **campana** (`eventos.campana` la hace sonar y balancearse), y marcas `campana` y `puerta`.
- **Música y efectos:** `python herramientas/musica.py 15.8 escenas/x/assets/fondo.wav escenas/x/efectos.json` crea `fondo_musica.wav` y `fondo_efectos.wav` (vuelo, campana, portazo, toldo, golpe). Hechos con código: no son de nadie más.
- **Mezcla:** la música baja sola cuando habla la voz (ver el comando ffmpeg en `aprendizaje/LEEME.md`).

## La selva (historia de Onoda)
- `lugares/selva.js` → `crearSelva({ eventos })`: claro con roca de guardia, palmeras, helechos, bananos, cocos, cueva, tronco con tablilla de rayitas, campamento con fogata, playa con lancha y mar.
- `eventos`: `avion: [desde, hasta]`, `panfletos: true` (caen del avión y se quedan en el suelo), `humo: hasta` (humo y barcos en el horizonte), `lluvia: [desde, hasta]`, `rayas: [[desde, cuántas], …]`.
- Marcas para la cámara y los personajes: `pie`, `claro`, `roca`, `bananos`, `helecho`, `cocos`, `cueva`, `campamento`, `fogata`, `comp1–3`, `sendero`, `playa`, `mar`, `lancha`, `megafono`, `tronco`, `fondo`, `cielo`, `humo`, `avion` (se mueve sola), `suzukiPlaya/Claro/Fuego`, `comandanteClaro/Playa`, `onodaPlaya`.
- Prueba: `aprendizaje/ver_selva.html` (12 vistas; `?luz=noche`, `?w=960&h=640` para verla horizontal).
- Personajes de la historia de Onoda: `personajes/onoda.js` (`onoda`) y `personajes/onoda_extras.js` (`suzuki`, `comandante('libro' | 'orden')`, también exportados como `comandanteLibro` y `comandanteOrden`). Se ven con `aprendizaje/ver_personaje.html?p=onoda|suzuki|comandante|orden`.

## La librería
- `lugares/libreria.js` → `crearLibreria()`: cuarto cálido con estantes de libros en tres paredes, mostrador (lámpara verde, libro abierto, campanilla, caja registradora, globo), alfombra, sillón, escalera, ventana con haz de luz y polvo, lámparas colgantes, y por fuera la fachada con cartel de libro, banco y calle. Vive en x = 100.
- `lugares/onoda_mundo.js` → `crearMundoOnoda({ eventos })`: la selva y la librería juntas en un solo lugar (marcas de la librería empiezan con `lib_`: `lib_entrada`, `lib_puerta`, `lib_comandante`, `lib_frente`, `lib_mostrador`, `lib_libros`, `lib_estantes`, `lib_ventana`, `lib_lampara`, `lib_escalera`, `lib_cartel`, `lib_centro`, `lib_globo`).
- Luz: ambiente nuevo `interior` en `luz.js`. Para el video: `luz: [{ desde: 0, nombre: 'dorada' }, { desde: 59, nombre: 'interior' }, { desde: 63.2, nombre: 'dorada' }]`.
- Cámara: para entrar a la librería, una `fija` por el eje de la puerta (x = 100), por ejemplo `pos: [100, 1.7, 9.5], hacia: [100, 1.5, 5.2], a: 'lib_comandante'`. Si la cámara se sale del eje, la pared del frente le tapa la vista.
- Prueba: `aprendizaje/ver_libreria.html` (9 vistas).

- Más personajes de Onoda (`personajes/onoda_extras.js`): `companero(0|1|2, id)` (casco + fusil · gorra + olla · sombrero + mapa; el `id` evita choques de dibujo si hay varios en escena), `panda` (orejas y manchas negras, bambú) y `yeti` (pelaje azulado, colmillitos, bola de nieve). Pruebas: `aprendizaje/ver_personaje.html?p=comp0|comp1|comp2|panda|yeti`.
- Marcas nuevas en la selva para los tres buscados de Suzuki: `retrato`, `panda`, `yeti` (en fila delante de Onoda).
