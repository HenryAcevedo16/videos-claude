// Short de GTA Trilogy: los cuadros vienen de Blender (motor3d/gta_trilogy.py); aquí van letras, letreros y sonido.
//   GTA_CUADROS=<carpeta> node motor2d/grabar.mjs escenas2d/gta_trilogy.mjs short salidas/gta_trilogy_v1.mp4 --fps 30
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { agrupar, capaLetras } from '../motor2d/letras.mjs';
import { T, clamp, frena } from '../motor2d/util.mjs';

const A = 'assets/gta_trilogy/';
const DURA = 57.0;
const CUADROS = process.env.GTA_CUADROS ?? 'salidas/gta_cuadros';
// segundos en que termina cada toma (igual que TOMAS en motor3d/gta_trilogy.py)
const FINES = [2.5, 4.7, 7.8, 10.0, 14.0, 17.1, 19.45, 21.8, 25.15, 28.2, 30.0, 33.7, 36.3, 38.45, 40.75, 42.8, 46.2, 49.25, 51.35, 53.95, DURA];

// palabra clave en rojo de cada frase (segundo en que empieza)
const ROJAS = [0.0, 3.14, 7.32, 9.06, 11.18, 13.24, 15.9, 17.32, 20.9, 23.44, 24.82, 28.78, 32.6, 35.24, 37.36, 40.02, 41.24, 45.16, 46.38, 49.38, 55.76];
const palabras = JSON.parse(readFileSync(A + 'tiempos.json', 'utf-8')).palabras
  .map((p) => ({ t: p.ini, w: p.palabra, clave: ROJAS.some((r) => Math.abs(p.ini - r) < 0.08) }));

const rotulo = (s, tam, color = '#fff', y = 0) => `<text x="0" y="${y}" text-anchor="middle" font-family="Arial Black, Arial" font-weight="900" font-size="${tam}" fill="${color}" stroke="${T}" stroke-width="${tam * 0.17}" stroke-linejoin="round" paint-order="stroke">${s}</text>`;
// letrero con "pop" en la parte de arriba. lineas = [[texto, tamaño, color]]
function cartel(t, a, b, W, H, lineas, alto = 0.11) {
  if (t < a || t >= b) return '';
  const u = frena(clamp((t - a) / 0.22, 0, 1));
  let y = 0;
  const s = lineas.map(([texto, tam, color], i) => { if (i) y += tam * 1.15; return rotulo(texto, tam, color, y); }).join('');
  return `<g transform="translate(${W / 2} ${H * alto}) scale(${1.6 - 0.6 * u}) rotate(-2)" opacity="${u}">${s}</g>`;
}
const cuenta = (t, a, b, desde, hasta) => desde + (hasta - desde) * frena(clamp((t - a) / (b - a), 0, 1));

// barra de chiste estilo videojuego (CALIDAD que se vacía)
function barra(t, a, b, W, H, nombre, lleno) {
  if (t < a || t >= b) return '';
  const u = frena(clamp((t - a) / 0.22, 0, 1)), ancho = 560;
  const color = lleno > 0.5 ? '#4dff5e' : lleno > 0.2 ? '#ffd21e' : '#ff3b30';
  return `<g transform="translate(${W / 2} ${H * 0.1}) scale(${u})">${rotulo(nombre, 62, '#fff', -20)}
<rect x="${-ancho / 2}" y="6" width="${ancho}" height="54" rx="12" fill="#222" stroke="${T}" stroke-width="10"/>
<rect x="${-ancho / 2 + 8}" y="14" width="${Math.max(6, (ancho - 16) * lleno)}" height="38" rx="8" fill="${color}"/></g>`;
}

function letreros(t, W, H) {
  let s = '';
  s += cartel(t, 0.05, 1.2, W, H, [['$60', 190, '#ffd21e']]);
  s += cartel(t, 15.9, 17.1, W, H, [['MODO PLASTILINA', 78, '#ffd21e']]);
  s += cartel(t, 17.2, 19.45, W, H, [['VISIBILIDAD: 0 %', 78, '#fff']]);
  // la lluvia tapa la pantalla entera cuando se dice "no se veía nada"
  if (t >= 18.4 && t < 19.45) s += `<rect width="${W}" height="${H}" fill="#eef4ff" opacity="${0.55 * clamp((t - 18.4) / 0.6, 0, 1)}"/>`;
  s += cartel(t, 20.9, 21.8, W, H, [['SOBRE EL AGUA:', 74], ['SECO', 130, '#ffd21e']]);
  s += cartel(t, 23.44, 25.15, W, H, [['PUENTE INVISIBLE', 82, '#ffd21e']]);
  s += cartel(t, 28.78, 30.0, W, H, [['2 FALTAS', 130, '#ff3b30']]);
  if (t >= 32.44 && t < 33.7) s += cartel(t, 32.44, 33.7, W, H, [[`${Math.round(cuenta(t, 32.45, 33.2, 2001, 2021))}`, 170, '#ffd21e']]);
  s += barra(t, 36.35, 38.45, W, H, 'CALIDAD', 1 - 0.95 * clamp((t - 36.5) / 1.2, 0, 1));
  s += cartel(t, 41.84, 42.8, W, H, [['NO DEBÍAN ESTAR', 82, '#ff3b30']]);
  if (t >= 49.38 && t < 51.35) {
    s += cartel(t, 49.38, 51.35, W, H, [['¡SÍGUENOS!', 130, '#ff3b30']], 0.09);
    s += cartel(t, 50.0, 51.35, W, H, [['MÁS HISTORIAS DE', 54], ['VIDEOJUEGOS', 80, '#ffd21e']], 0.16);
    // botón de suscribirse que late (el personaje lo señala sin taparlo)
    const late = 1 + 0.06 * Math.sin(t * 9);
    s += `<g transform="translate(${W * 0.72} ${H * 0.78}) scale(${late})"><rect x="-190" y="-55" width="380" height="110" rx="55" fill="#ff2a1e" stroke="${T}" stroke-width="10"/>${rotulo('SUSCRIBIRSE', 40, '#fff', 14)}</g>`;
  }
  s += cartel(t, 51.5, 53.95, W, H, [['$60', 190, '#ffd21e']]);
  s += cartel(t, 55.66, DURA, W, H, [['ORIGINAL: 1', 96, '#4dff5e'], ['REMASTER: 0', 96, '#ff3b30']]);
  // destellos de glitch al desaparecer la caja
  if (t >= 3.14 && t < 3.4) for (let i = 0; i < 9; i++) s += `<rect x="${(i * 337) % W - 100}" y="${300 + ((i * 517 + Math.floor(t * 40) * 131) % 1100)}" width="${260 + (i % 3) * 120}" height="${14 + (i % 4) * 10}" fill="${['#2fd6ea', '#ff3b30', '#fff'][i % 3]}" opacity="0.8"/>`;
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
<defs><radialGradient id="vin" cx="50%" cy="45%" r="75%"><stop offset="60%" stop-color="#000" stop-opacity="0"/><stop offset="100%" stop-color="#000" stop-opacity="0.5"/></radialGradient></defs>
<image width="${W}" height="${H}" xlink:href="data:image/png;base64,${datos}"/>
<rect width="${W}" height="${H}" fill="url(#vin)"/>${letreros(t, W, H)}${capaLetras(grupos, t, 'short', W, H)}</svg>`;
        },
      };
    },
    efectos: [
      { tipo: 'silencio', t: 0, dura: 1.6 },
      { tipo: 'silencio', t: 51.4, dura: 2.2 },
      { tipo: 'tenso', t: 38.5, dura: 4.2 },
      { tipo: 'lluvia', t: 17.1, dura: 4.5, vol: 0.5 }, { tipo: 'lluvia', t: 51.35, dura: 2.6, vol: 0.4 },
      ...[0.05, 6.7, 12.35, 18.5, 35.3, 40.1].map((t) => ({ tipo: 'golpe', t, vol: 0.5 })),
      ...[35.63, 35.75, 35.87, 35.99, 36.11].map((t) => ({ tipo: 'golpe', t, vol: 0.28 })),
      ...[1.28, 1.44, 1.6, 8.12, 8.32, 8.52, 26.0, 26.9, 47.62].map((t) => ({ tipo: 'bit8', t, dura: 0.2, vol: 0.35 })),
      { tipo: 'bit8', t: 3.14, dura: 0.35, vol: 0.5 },
      ...[7.32, 13.24, 28.78, 29.28, 44.8, 55.72].map((t) => ({ tipo: 'campana', t, vol: 0.4 })),
      { tipo: 'vuelo', t: 6.15, dura: 0.6, vol: 0.5 }, { tipo: 'vuelo', t: 22.2, dura: 2.6, vol: 0.4 }, { tipo: 'vuelo', t: 41.1, dura: 0.7, vol: 0.5 }, { tipo: 'vuelo', t: 46.35, dura: 1.0, vol: 0.5 },
      { tipo: 'portazo', t: 40.05, vol: 0.7 }, { tipo: 'pasos', t: 30.0, dura: 1.6, vol: 0.5 },
    ],
    voz: A + 'voz.wav',
    dura: DURA,
  };
}
