// Short de Zelda: los cuadros vienen de Blender (motor3d/zelda.py); aquí van letras, letreros y sonido.
//   ZELDA_CUADROS=<carpeta> node motor2d/grabar.mjs escenas2d/zelda.mjs short salidas/zelda_v1.mp4 --fps 30
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { agrupar, capaLetras } from '../motor2d/letras.mjs';
import { T, clamp, frena } from '../motor2d/util.mjs';

const A = 'assets/zelda/';
const DURA = 55.5;
const CUADROS = process.env.ZELDA_CUADROS ?? 'salidas/zelda_cuadros';
// segundos en que termina cada toma (igual que TOMAS en motor3d/zelda.py)
const FINES = [4.55, 5.9, 8.05, 9.2, 13.35, 15.35, 19.95, 22.15, 23.65, 25.25, 26.95, 27.9, 28.75, 32.55, 34.7, 37.75, 40.15, 42.95, 46.7, 47.95, 50.35, 52.15, DURA];

// palabras clave en rojo (segundo en que empieza cada una)
const ROJAS = [3.48, 4.9, 7.72, 10.84, 14.38, 15.98, 20.88, 22.94, 23.94, 25.8, 27.24, 28.06, 31.98, 33.54, 35.88, 38.12, 41.76, 44.36, 47.44, 49.84, 52.28];
const palabras = JSON.parse(readFileSync(A + 'tiempos.json', 'utf-8')).palabras
  .map((p) => ({ t: p.ini, w: p.palabra, clave: ROJAS.some((r) => Math.abs(p.ini - r) < 0.08) }));

const rotulo = (s, tam, color = '#fff', y = 0) => `<text x="0" y="${y}" text-anchor="middle" font-family="Arial Black, Arial" font-weight="900" font-size="${tam}" fill="${color}" stroke="${T}" stroke-width="${tam * 0.17}" stroke-linejoin="round" paint-order="stroke">${s}</text>`;
// letrero con "pop" en la parte de arriba. lineas = [[texto, tamaño, color]]
function cartel(t, a, b, W, H, lineas, alto = 0.13) {
  if (t < a || t >= b) return '';
  const u = frena(clamp((t - a) / 0.22, 0, 1));
  let y = 0;
  const s = lineas.map(([texto, tam, color], i) => { if (i) y += tam * 1.15; return rotulo(texto, tam, color, y); }).join('');
  return `<g transform="translate(${W / 2} ${H * alto}) scale(${1.6 - 0.6 * u}) rotate(-2)" opacity="${u}">${s}</g>`;
}
const cuenta = (t, a, b, desde, hasta) => desde + (hasta - desde) * frena(clamp((t - a) / (b - a), 0, 1));

function letreros(t, W, H) {
  let s = '';
  s += cartel(t, 0.05, 1.66, W, H, [['¿POR QUÉ ZELDA', 84], ['ES EL MEJOR?', 96, '#ffd21e']]);
  s += cartel(t, 1.66, 3.4, W, H, [['1998', 190, '#ffd21e']]);
  s += cartel(t, 3.5, 4.55, W, H, [['99/100', 150, '#4dff5e']]);
  s += cartel(t, 4.9, 5.9, W, H, [['3 RAZONES', 120]]);
  s += cartel(t, 5.96, 8.0, W, H, [['RAZÓN 1', 96, '#ffd21e']], 0.08);
  s += cartel(t, 14.38, 15.35, W, H, [['Z-TARGETING', 112, '#5cff6a'], ['LO HIZO FAMOSO', 70]]);
  if (t >= 15.46 && t < 19.95) s += cartel(t, 16.0, 19.95, W, H, [['OBJETIVO FIJADO', 74, '#5cff6a']], 0.1);
  s += cartel(t, 20.06, 22.15, W, H, [['RAZÓN 2', 96, '#ffd21e']], 0.08);
  if (t >= 23.9 && t < 25.25) {
    const n = Math.min(7, 1 + Math.floor((t - 23.9) / 0.16));
    s += cartel(t, 23.9, 25.25, W, H, [[`${n} AÑO${n > 1 ? 'S' : ''}`, 150, '#ffffff'], ['DESPUÉS', 90, '#ffd21e']]);
  }
  s += cartel(t, 25.46, 26.95, W, H, [['HYRULE CAMBIÓ', 92, '#ff6a3d']]);
  if (t >= 29.82 && t < 32.55) s += cartel(t, 29.82, 32.55, W, H, [[`${Math.round(cuenta(t, 29.9, 31.2, 1998, 2026))}`, 170, '#ffd21e']]);
  s += cartel(t, 32.64, 34.7, W, H, [['RAZÓN 3', 96, '#ffd21e']], 0.08);
  s += cartel(t, 36.3, 37.75, W, H, [['40/40', 170, '#ffd21e']]);
  s += cartel(t, 38.12, 40.15, W, H, [['METACRITIC', 90]]);
  if (t >= 40.4 && t < 42.95) s += cartel(t, 40.4, 42.95, W, H, [[cuenta(t, 40.5, 42.0, 0, 7.6).toFixed(1).replace('.', ',') + ' M', 160, '#ffd21e'], ['COPIAS', 80]]);
  s += cartel(t, 43.2, 44.3, W, H, [['2026', 150]]);
  s += cartel(t, 45.76, 46.7, W, H, [['EMPATE: 99', 100, '#4dff5e']]);
  s += cartel(t, 47.44, 47.95, W, H, [['#1', 200, '#ffd21e']]);
  s += cartel(t, 48.3, 49.0, W, H, [['NO ES NOSTALGIA', 76]]);
  s += cartel(t, 52.28, DURA, W, H, [['¡SÍGUENOS!', 130, '#ff3b30'], ['MÁS HISTORIAS DE', 58], ['VIDEOJUEGOS', 78, '#ffd21e']]);
  // destello al sacar la espada y al llegar al futuro
  for (const a of [23.65, 25.25]) if (t >= a && t < a + 0.35) s += `<rect width="${W}" height="${H}" fill="#fff" opacity="${0.9 * (1 - (t - a) / 0.35)}"/>`;
  return s;
}

export default function config() {
  return {
    crear: () => {
      const W = 1080, H = 1920, grupos = agrupar(palabras);
      let ultimo = -1, datos = '';
      return {
        W, H, dura: DURA, cortes: FINES.slice(0, -1),
        render(t) {
          const f = Math.min(Math.round(t * 30), Math.round(DURA * 30) - 1);
          if (f !== ultimo) { ultimo = f; datos = readFileSync(join(CUADROS, `f${String(f).padStart(5, '0')}.png`)).toString('base64'); }
          return `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
<defs><radialGradient id="vin" cx="50%" cy="45%" r="75%"><stop offset="60%" stop-color="#000" stop-opacity="0"/><stop offset="100%" stop-color="#000" stop-opacity="0.56"/></radialGradient></defs>
<image width="${W}" height="${H}" xlink:href="data:image/png;base64,${datos}"/>
<rect width="${W}" height="${H}" fill="url(#vin)"/>${letreros(t, W, H)}${capaLetras(grupos, t, 'short', W, H)}</svg>`;
        },
      };
    },
    efectos: [
      { tipo: 'silencio', t: 0, dura: 1.6 },
      { tipo: 'silencio', t: 50.4, dura: 1.8 },
      { tipo: 'tenso', t: 9.2, dura: 4.1 },
      { tipo: 'tenso', t: 25.3, dura: 1.6 },
      ...[1.66, 7.6, 14.4, 25.35, 38.9, 47.4, 49.05].map((t) => ({ tipo: 'golpe', t, vol: 0.5 })),
      ...[3.5, 15.5, 23.0, 36.9, 51.45].map((t) => ({ tipo: 'campana', t, vol: 0.4 })),
      ...[4.6, 4.88, 5.16, 35.7, 35.98, 36.26, 36.54, 42.0].map((t) => ({ tipo: 'bit8', t, dura: 0.2, vol: 0.35 })),
      { tipo: 'espadas', t: 9.4, vol: 0.45 }, { tipo: 'espadas', t: 11.2, vol: 0.35 },
      { tipo: 'vuelo', t: 18.0, dura: 1.8, vol: 0.5 }, { tipo: 'vuelo', t: 23.7, dura: 1.4, vol: 0.6 }, { tipo: 'vuelo', t: 44.2, dura: 0.7, vol: 0.5 },
      { tipo: 'ocarina', t: 8.1, dura: 1.1, vol: 0.5 }, { tipo: 'ocarina', t: 27.95, dura: 0.9, vol: 0.55 },
    ],
    voz: A + 'voz.wav',
    dura: DURA,
  };
}
