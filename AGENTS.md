# Proyecto: shorts animados de historia (estilo Historically)

Instrucciones para cualquier asistente de IA (Codex, Cursor, Copilot, Gemini, etc.).
Es lo mismo que `CLAUDE.md`, que solo lee Claude Code.

**Antes de hacer cualquier cosa, lee `REGLAS.md` y síguelo al pie de la letra.**
Ahí está cómo se hace todo: guion, voz, música, personajes, lugares, luz, cámara, letras, chistes, revisión, entrega y GitHub.

- Habla siempre en español sencillo. El dueño no sabe diseñar: recomienda una opción y espera su respuesta.
- Si el dueño aprueba o pide algo nuevo que cambia la forma de trabajar, actualiza `REGLAS.md`.
- Lo aprendido en cada video se anota en `aprendizaje/LEEME.md`.

## Por dónde empezar
- Ejemplos aprobados para copiar el formato:
  - `escenas2d/final_fantasy_x.mjs` (videojuego, con Pixel);
  - `escenas2d/teutoburgo_short.mjs` (historia, con Chispa).
- Cómo funciona el motor: `motor2d/LEEME.md`.

## Lo que hay que tener instalado
- Node (con `npm install`), ffmpeg y Python con numpy y Whisper.
- La voz usa Fish Audio. La clave va en la variable de entorno `FISH_API_KEY` y nunca se escribe en archivos. Si no está, pídesela al dueño.
