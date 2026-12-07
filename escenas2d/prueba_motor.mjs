// Prueba del motor 2D (10 s, sin voz): enseña lugar en capas, Chispa armada,
// cámara, luz que cambia y letras. Sirve igual en 'short' y en 'largo'.
import { archivo } from '../motor2d/lugares/archivo.mjs';
import { chispa } from '../motor2d/personajes/chispa.mjs';

const pal = (lista) => lista.map(([t, w, clave]) => ({ t, w, clave: !!clave }));

export default (formato) => ({
  lugar: archivo,
  personajes: [{
    id: 'chispa', def: chispa, x: 1500, y: 1790, escala: 1.5, mira: 1,
    caras: [
      { desde: 0, cara: 'normal' }, { desde: 1.6, cara: 'feliz' }, { desde: 3.0, cara: 'sorpresa' },
      { desde: 4.2, cara: 'normal' }, { desde: 7.0, cara: 'pensando' }, { desde: 8.4, cara: 'feliz' },
    ],
    poses: [
      { desde: 0, pose: 'normal' }, { desde: 1.7, pose: 'arriba' }, { desde: 2.3, pose: 'brazos' },
      { desde: 3.0, pose: 'susto' }, { desde: 4.2, pose: 'senala' }, { desde: 7.0, pose: 'pensar' },
      { desde: 8.4, pose: 'explica' },
    ],
    cabeza: [{ desde: 0, a: 0 }, { desde: 3.0, a: -6 }, { desde: 4.2, a: 4 }, { desde: 7.0, a: 8 }, { desde: 8.4, a: 0 }],
    camina: [{ desde: 6.9, hasta: 7.9, a: 1620 }],
    habla: [[1.7, 2.8], [3.1, 4.0], [7.1, 8.3], [8.5, 9.3]],
  }],
  plan: [
    { dura: 1.6, mira: 'todo', alto: 1900, mov: 'acercar', fuerza: 0.06 },
    { dura: 1.4, mira: 'chispa', alto: 1000, mov: 'acercar', fuerza: 0.08 },
    { dura: 1.2, mira: 'chispa.cara', alto: 620, mov: 'fijo', golpe: true, sacudida: 0.6 },
    { dura: 1.2, mira: 'globo', alto: 560, mov: 'acercar', fuerza: 0.1 },
    { dura: 1.6, mira: 'ventana', alto: 1000, mov: 'subir', fuerza: 0.12 },
    { dura: 1.4, mira: 'chispa.cara', dx: 300, dy: 80, alto: 1150, mov: 'acercar', fuerza: 0.08 },
    { dura: 1.6, mira: 'chispa.cara', alto: 680, mov: 'alejar', fuerza: 0.12 },
  ],
  luz: [{ desde: 0, luz: 'dia' }, { desde: 5.6, luz: 'noche', cambio: 1.2 }],
  palabras: pal([
    [0.15, 'Este'], [0.45, 'es'], [0.75, 'el'], [1.0, 'archivo', 1],
    [1.75, 'y'], [1.95, 'ella'], [2.2, 'es'], [2.45, 'Chispa', 1],
    [3.15, '¿Qué'], [3.45, 'fue'], [3.7, 'eso?'],
    [4.35, 'Su'], [4.6, 'globo', 1],
    [5.6, 'Y'], [5.8, 'se'], [6.0, 'hace'], [6.3, 'de'], [6.55, 'noche', 1],
    [7.15, 'Hora'], [7.45, 'de'], [7.65, 'una'], [7.95, 'historia', 1],
    [8.6, '¿Listos?'],
  ]),
  efectos: [{ tipo: 'golpe', t: 3.0, vol: 0.6 }],
  dura: 10.0,
});
