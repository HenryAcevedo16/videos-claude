# MigajasGaming - Video 1: montaje en Remotion

Video largo horizontal 1920x1080, 30 fps, en espanol. Este proyecto NO sigue REGLAS.md
(esas reglas son para los shorts de historia), SALVO EL AUDIO: secciones 3 (voz) y 4 (musica y efectos).
La voz es Adam (no la "Esqueleto voz" de la regla 3.1).

## Material
- Audio: `audio_<id>_vN/guion_completo.mp3` (usar el N mas alto), generado por `generar.py`.
  `secciones.json` dice en que segundo empieza cada seccion y `tiempos.json` cada palabra.
  Ignorar los tramos 0:00-9:45 de las carpetas del paquete.
- Musica y efectos: `herramientas/musica.py`, segun la regla 4.
- Textos narrados: `0*.txt`.
- Imagenes y clips: ya estan en `paquete/`, ordenados por tramo.
  El guion de `paquete/.../Registros` es viejo: no usarlo.
- Creditos completos: `paquete/.../Registros/Creditos del Video 1.md`.

## Imagenes por audio (en orden)
| Audio | Imagenes (prefijo del archivo) |
|---|---|
| 01 gancho | V1-01, V1-02, V1-03 |
| 02 E.T. | V1-03, V1-04 (mapa, rotulo "ilustrativo"), V1-11 |
| 03 crash | V1-06, V1-02b; cifras animadas con la fuente "Wikipedia: Video game crash of 1983" |
| 04 excavacion | V1-07, V1-05, V1-12, V1-10, V1-09, V1-11 |
| 05 Polybius | 116fe12f, 2197505a, V1-13c, V1-14, V1-15, V1-16, V1-17, V1-18, V1-19, V1-20, V1-21, V1-22 |
| 06 Nintendo PlayStation | V1-25, V1-26, V1-23, V1-24, V1-27, V1-28, V1-30 |
| 07 cierre | V1-31 |

## Reglas
- Credito en pantalla en cada imagen de terceros (autor y licencia).
- V1-14 y V1-15: rotulo "sin verificar". V1-20 y V1-21: "juego real, no el arcade de 1981".
- V1-26 y todo fondo hecho con IA: rotulo "imagen generada con IA".
- USAR TODOS los archivos de imagen y video del paquete (pedido del dueno). Al terminar, comprobarlo
  con una lista archivo por archivo. Hay dos fotos V1-05: van las dos.
  `ccd221f3....mp4` es copia exacta de V1-13c: con usarlo una vez basta.
- V1-18 y V1-19: tapar nombres y fotos de las personas y recortar la franja negra de abajo
  (dice "grupo por confirmar"); poner credito propio "Google Groups, 2022" / "Google Groups, 2016".
- 116fe12f (sala de arcade) y 2197505a (juego de peleas): sin sonido, rotulo "imagen ilustrativa".
  Parecen de Pexels: confirmar el autor antes de publicar.
- V1-04: si el fondo no trae puntos, colocar Alamogordo y El Paso en su posicion real.
- V1-29 no existe todavia.
- Movimiento lento en las fotos; fotos verticales enteras sobre fondo oscuro, sin recortar.
- Mostrar primero el gancho para aprobarlo y despues renderizar todo a `salidas/migajas_video1.mp4`.
