# Motor 2D (estilo Historically) — explicado simple

Dibujo plano con contorno negro, como Historically. **Un solo motor para shorts (vertical) y videos largos (horizontal).**
El motor 3D viejo sigue en `motor/` sin tocar.

## Las piezas (cada una en su archivo, se cambian sin tocar las otras)

| Pieza | Archivo | Qué hace |
|---|---|---|
| Personaje | `personajes/chispa.mjs` (+ `caras.mjs`) | Chispa armada en piezas que giran: brazos (hombro), cabeza (cuello), mechón (raíz), cuerpo (cadera). 7 caras, 9 poses, habla, parpadea, respira, camina con rebote. |
| Lugar | `lugares/archivo.mjs` | El archivo, **ancho** (3400×1920) para recortar en vertical u horizontal. 3 capas que se deslizan a distinta velocidad: fondo, medio, frente. Tiene **marcas** con nombre. |
| Cámara | `camara.mjs` | Lee un plan de tomas. Corte seco entre tomas y, dentro de cada toma, un movimiento lento: `acercar`, `alejar`, `deslizar`, `subir`, `bajar`, `fijo`. Extras: `golpe`, `sacudida`, `giro`, `entre` (dos cosas a la vez). |
| Luz | `luz.mjs` | Ambientes: `dia`, `atardecer`, `noche`, `susto`. Cambian el cielo de la ventana, el tinte, la viñeta y el brillo de la vela. Se pueden encadenar con transición. |
| Letras | `letras.mjs` | Subtítulos de 1 a 3 palabras; la palabra clave en rojo, entra grande y se encoge. |
| Escena | `escena.mjs` | Junta todo y dibuja el segundo `t`. |
| Grabar | `grabar.mjs` | Hace el video (con música y "swish" en cada corte, y la voz si la hay) o fotos para revisar. |

## Marcas del archivo
`todo, ventana, mapa, retrato, estantes, reloj, sillon, puerta, escritorio, globo, vela`
y de cada personaje: `chispa`, `chispa.cara`, `chispa.pies`.

## Caras y poses de Chispa
- Caras: `normal, sorpresa, feliz, susto, enojo, pensando, dormido`
- Poses: `normal, brazos, arriba, senala, senalaIzq, encoge, pensar, susto, explica`

## Una toma de cámara
```js
{ dura: 1.2, mira: 'chispa.cara', alto: 620, mov: 'acercar', fuerza: 0.1, golpe: true }
```
`alto` = cuánto del escenario se ve de arriba a abajo (1920 = todo; 600 = primer plano de cara).
El mismo plan sirve en los dos formatos: el horizontal ve más a los lados.

## Cómo grabar
```
node motor2d/grabar.mjs escenas2d/prueba_motor.mjs short salidas/prueba2d_short.mp4
node motor2d/grabar.mjs escenas2d/prueba_motor.mjs largo salidas/prueba2d_largo.mp4
node motor2d/grabar.mjs escenas2d/prueba_motor.mjs short aprendizaje/motor2d_prueba --fotos 1,3.5,7
```
Velocidad medida: 300 cuadros (10 s) en ~7 s → un video de 20 min tardaría unos 15 min.

## Pendiente
- Ritmo para videos largos (solo medimos shorts del canal).
- Chistes de pantalla tipo videojuego (contadores, "MISSION PASSED"): hay un gancho `encima(t, W, H)` en la escena.
- Más lugares y personajes secundarios.
