// Teutoburgo · primeros 15 s · versión 1
// Voz: assets/teutoburgo/voz_15s.wav (grito de Augusto con eco en 0.4 s + narración desde 3.4 s)
import { readFileSync } from 'node:fs';
import { archivo } from '../motor2d/lugares/archivo.mjs';
import { palacio, mapaGermania, camino } from '../motor2d/lugares/roma.mjs';
import { chispa } from '../motor2d/personajes/chispa.mjs';
import { augusto, legionario } from '../motor2d/personajes/romanos.mjs';
import { clamp, frena, T } from '../motor2d/util.mjs';

const A = 'assets/teutoburgo/';
const leer = (f, desfase) => JSON.parse(readFileSync(A + f, 'utf-8')).palabras.map((p) => ({ t: p.ini + desfase, w: p.palabra }));
export const CLAVES = ['legiones!', 'poderoso', 'puerta.', 'pasó?', '9.', 'Germania.', '20.000'];
export const palabras = [...leer('grito_tiempos.json', 0.4), ...leer('narra_tiempos.json', 3.4)]
  .map((p) => ({ ...p, clave: CLAVES.includes(p.w) }));

// Augusto golpea la cabeza contra la puerta en estos segundos
export const GOLPES = [1.55, 2.15, 2.75, 5.55, 6.15];
const golpe = (t) => GOLPES.reduce((m, h) => Math.max(m, Math.exp(-(((t - h) / 0.12) ** 2))), 0);

// Columna de legionarios: 3 filas que marchan hacia la derecha sin parar
function columnaLegion() {
  const filas = [{ y: 1440, e: 1.05 }, { y: 1560, e: 1.25 }, { y: 1700, e: 1.45 }];
  const v = 130, tramo = 3400 + 900;
  const lista = [];
  filas.forEach((f, r) => {
    for (let n = 0; n < 9; n++) {
      const x0 = -450 + n * 480 + r * 160;
      const esAguila = r === 2 && n === 0;
      lista.push({
        id: esAguila ? 'aguila' : `leg${r}_${n}`, lugar: 'camino',
        def: legionario(r * 9 + n, { aguila: esAguila }), x: x0, y: f.y, escala: f.e, fase: n * 0.37,
        poses: [{ desde: 0, pose: 'marcha' }],
        caras: [{ desde: 0, cara: n % 4 === 1 ? 'enojo' : 'normal' }],
        anim: (t) => {
          const xr = ((x0 + 450 + v * t) % tramo) - 450;
          const ph = t * Math.PI * 3.4 + n;
          return { dx: xr - x0, paso: Math.sin(ph), salto: Math.abs(Math.sin(ph)) * 9 };
        },
      });
    }
  });
  return lista;
}

export function encimaV1(t, W, H) {
  let s = '';
  // "AÑO 9 d. C." que cae como sello
  if (t >= 7.75 && t < 10.7) {
    const u = frena(clamp((t - 7.75) / 0.25, 0, 1));
    const esc = 1.8 - 0.8 * u;
    s += `<g transform="translate(${W / 2} ${H * 0.16}) scale(${esc}) rotate(-4)" opacity="${u}">
      <rect x="-320" y="-80" width="640" height="150" rx="20" fill="#f1dfb0" stroke="${T}" stroke-width="10"/>
      <text x="0" y="28" text-anchor="middle" font-family="Georgia, serif" font-weight="700" font-size="92" fill="#7a2a20">AÑO 9 d. C.</text></g>`;
  }
  // contador de soldados
  if (t >= 10.8 && t < 12.4) {
    const n = Math.round(20000 * frena(clamp((t - 10.85) / 0.7, 0, 1)) / 10) * 10;
    s += `<g transform="translate(${W / 2} ${H * 0.15})">
      <rect x="-300" y="-85" width="600" height="150" rx="24" fill="#1b1b1f" opacity=".85"/>
      <text x="0" y="30" text-anchor="middle" font-family="'Arial Black', Arial" font-weight="900" font-size="100" fill="#fff" stroke="${T}" stroke-width="4">${n.toLocaleString('es-ES')}</text></g>`;
  }
  return s;
}

export function configV1() {
  return {
    lugares: { palacio, archivo, mapa: mapaGermania({ marcha: [8.6, 10.3] }), camino },
    voz: A + 'voz_15s.wav',
    personajes: [
      {
        id: 'augusto', def: augusto, lugar: 'palacio', x: 1880, y: 1490, escala: 1.7, mira: 1,
        caras: [{ desde: 0, cara: 'enojo' }],
        poses: [{ desde: 0, pose: 'grita' }, { desde: 1.3, pose: 'golpea' }, { desde: 3.0, pose: 'grita' }, { desde: 5.3, pose: 'golpea' }],
        habla: [[0.4, 2.95]],
        anim: (t) => { const g = golpe(t); return { inclinar: 17 * g, dx: 30 * g }; },
      },
      {
        id: 'chispa', def: chispa, lugar: 'archivo', x: 1500, y: 1790, escala: 1.5,
        caras: [{ desde: 0, cara: 'sorpresa' }], poses: [{ desde: 0, pose: 'encoge' }], habla: [[6.95, 7.6]],
      },
      ...columnaLegion(),
    ],
    plan: [
      { dura: 0.4, lugar: 'negro' },
      { dura: 0.85, lugar: 'palacio', luz: 'atardecer', mira: 'augusto.cara', alto: 640, mov: 'fijo', golpe: true, sacudida: 0.5 },
      { dura: 1.7, lugar: 'palacio', luz: 'atardecer', entre: ['augusto.cara', 'aldaba'], alto: 1000, mov: 'acercar', fuerza: 0.08 },
      { dura: 2.4, lugar: 'palacio', luz: 'atardecer', mira: 'todo', alto: 1850, mov: 'acercar', fuerza: 0.08 },
      { dura: 1.55, lugar: 'palacio', luz: 'atardecer', entre: ['augusto.cara', 'aldaba'], alto: 820, mov: 'fijo', sacudida: 0.4 },
      { dura: 0.8, lugar: 'archivo', luz: 'dia', mira: 'chispa.cara', alto: 640, mov: 'fijo', golpe: true },
      { dura: 0.8, lugar: 'mapa', luz: 'dia', mira: 'todo', alto: 1900, mov: 'acercar', fuerza: 0.05 },
      { dura: 1.45, lugar: 'mapa', luz: 'dia', mira: 'ruta', alto: 1250, mov: 'acercar', fuerza: 0.08 },
      { dura: 0.8, lugar: 'mapa', luz: 'dia', mira: 'germania', alto: 1300, mov: 'fijo', golpe: true },
      { dura: 1.65, lugar: 'camino', luz: 'dia', mira: 'columna', alto: 1500, mov: 'acercar', fuerza: 0.06 },
      { dura: 1.3, lugar: 'camino', luz: 'dia', mira: 'aguila.cara', dy: -260, alto: 1000, mov: 'subir', fuerza: 0.1 },
      { dura: 1.3, lugar: 'camino', luz: 'susto', mira: 'bosque', alto: 1000, mov: 'acercar', fuerza: 0.12 },
    ],
    luz: 'dia',
    palabras,
    efectos: [
      { tipo: 'silencio', t: 0, dura: 3.2 },
      { tipo: 'tenso', t: 3.2, dura: 12 },
      ...GOLPES.map((g) => ({ tipo: 'golpe', t: g - 0.03, vol: 0.55 })),
    ],
    encima: encimaV1,
    dura: 15,
  };
}

export default () => configV1();
