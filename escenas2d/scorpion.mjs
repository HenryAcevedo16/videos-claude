// Scorpion · Short (57,6 s). Todo de diseño propio (nada oficial de Mortal Kombat).
// Voz: assets/scorpion/voz.wav · tiempos: tiempos.json · guion y tiempos: historias/scorpion.md
import { readFileSync } from 'node:fs';
import { duelo, cartel, arcade, casa, escarcha, portal, arena, sombras } from '../motor2d/lugares/scorpion.mjs';
import { hanzo, scorpion, scorpionEspalda, subzero, silueta, siluetaHielo, esposa, hijo, quanchi } from '../motor2d/personajes/scorpion.mjs';
import { pixel } from '../motor2d/personajes/pixel.mjs';
import { clamp, frena, T } from '../motor2d/util.mjs';

const A = 'assets/scorpion/';
const CIAN = '#2fd6ea';
const DURA = 57.6;

// ---------- letras: palabras clave en rojo (por ventana de tiempo), líneas de Pixel en cian ----------
const ROJAS = [[1.7, 2.0], [55.3, 55.6], [6.4, 6.5], [11.8, 12.0], [12.4, 12.6], [15.9, 16.1], [23.2, 23.4], [28.0, 28.1], [29.3, 29.5],
  [39.0, 39.1], [39.3, 39.4], [44.4, 44.6], [48.7, 49.2], [50.0, 50.1]];
const PIXEL = [[17.05, 18.9], [33.85, 35.9], [49.95, 53.1]];
const palabras = JSON.parse(readFileSync(A + 'tiempos.json', 'utf-8')).palabras.map((p) => {
  const esPixel = PIXEL.some(([a, b]) => p.ini >= a && p.ini < b);
  return { t: p.ini, w: p.palabra, clave: ROJAS.some(([a, b]) => p.ini >= a && p.ini <= b), color: esPixel ? CIAN : undefined };
});

// ---------- tomas (segundo en que TERMINA cada una) ----------
const tomas = [];
const toma = (fin, o) => tomas.push({ fin, ...o });

// 1 · silueta de ninja entre llamas mirando a otra envuelta en hielo
toma(2.5, { lugar: 'duelo', luz: 'noche', entre: ['sil', 'silH'], dy: 250, alto: 1500, mov: 'acercar', fuerza: 0.05, golpes: [1.85] });
// 2 · cartel y máquina recreativa
toma(5.9, { lugar: 'cartel', luz: 'noche', mira: 'cartel', altoDesde: 1920, alto: 1800, mov: 'fijo', golpes: [5.5] });
toma(7.75, { lugar: 'arcade', luz: 'interior', mira: 'pantalla', altoDesde: 1700, alto: 1100, mov: 'fijo' });
// 3 · Hanzo y su familia ante la casa
toma(10.0, { lugar: 'casa', luz: 'atardecer', mira: 'hanzo.cara', alto: 820, mov: 'acercar', fuerza: 0.05 });
toma(11.6, { lugar: 'casa', luz: 'atardecer', mira: 'casa', dy: 420, alto: 1500, mov: 'acercar', fuerza: 0.06 });
toma(13.55, { lugar: 'casa', luz: 'atardecer', entre: ['esposa.cara', 'hijo.cara'], dy: 120, alto: 900, mov: 'acercar', fuerza: 0.05 });
// 4 · Sub-Zero derrota a Hanzo
toma(15.9, { lugar: 'escarcha', luz: 'noche', entre: ['hanzoE', 'sub'], dy: 250, alto: 1600, mov: 'acercar', fuerza: 0.05, golpes: [15.5] });
toma(17.0, { lugar: 'escarcha', luz: 'noche', mira: 'sub.cara', alto: 780, mov: 'acercar', fuerza: 0.05 });
// 5 · Pixel: ¿Game over para Hanzo?
toma(18.95, { lugar: 'arcade', luz: 'interior', entre: ['pix.cara', 'pantalla'], dy: 150, alto: 1250, mov: 'acercar', fuerza: 0.05 });
// 6 · Hanzo vuelve del infierno: Scorpion
toma(21.2, { lugar: 'portal', luz: 'atardecer', mira: 'portal', dy: 300, alto: 1700, mov: 'acercar', fuerza: 0.06, golpes: [19.65] });
toma(23.0, { lugar: 'portal', luz: 'atardecer', mira: 'sc.cara', alto: 760, mov: 'acercar', fuerza: 0.06 });
toma(23.95, { lugar: 'portal', luz: 'atardecer', mira: 'sc', alto: 1400, mov: 'fijo', golpes: [23.3] });
// 7 · la casa en ruinas
toma(28.7, { lugar: 'casaR', luz: 'nublado', entre: ['scE', 'puerta'], dy: 150, altoDesde: 1900, alto: 1500, mov: 'acercar', fuerza: 0.04, golpes: [28.05] });
// 8 · torneo: venganza
toma(29.95, { lugar: 'arena', luz: 'calido', mira: 'sc2.cara', alto: 760, mov: 'acercar', fuerza: 0.05, zooms: [29.38] });
toma(31.0, { lugar: 'arena', luz: 'calido', entre: ['sc2', 'sz2'], dy: 200, alto: 1700, mov: 'acercar', fuerza: 0.05 });
toma(32.1, { lugar: 'arena', luz: 'calido', mira: 'sz2.cara', dx: -150, dy: 120, alto: 1050, mov: 'alejar', fuerza: 0.06 });
toma(33.8, { lugar: 'arena', luz: 'calido', entre: ['sc2', 'sz2'], dy: 200, alto: 1700, mov: 'acercar', fuerza: 0.05, golpes: [33.0], zooms: [33.0] });
// 9 · Pixel: ¿Venganza completada?
toma(36.05, { lugar: 'arenaB', luz: 'calido', mira: 'pixA.cara', dy: 200, alto: 1200, mov: 'acercar', fuerza: 0.05 });
// 10 · el hechicero
toma(38.5, { lugar: 'escarchaB', luz: 'noche', mira: 'subI.cara', dy: 100, alto: 950, mov: 'acercar', fuerza: 0.05 });
toma(39.75, { lugar: 'sombrasA', luz: 'noche', mira: 'centro', alto: 1300, mov: 'fijo', golpes: [39.1] });
toma(41.2, { lugar: 'casaF', luz: 'atardecer', mira: 'quanF', dy: -200, alto: 1500, mov: 'acercar', fuerza: 0.05 });
toma(43.0, { lugar: 'casaF', luz: 'atardecer', entre: ['quanF', 'subF'], alto: 1500, mov: 'acercar', fuerza: 0.05 });
toma(45.0, { lugar: 'sombrasB', luz: 'noche', entre: ['scS', 'quanS'], alto: 1500, mov: 'acercar', fuerza: 0.05, golpes: [44.5] });
// 11 · Scorpion de espaldas y el hechicero detrás
toma(47.0, { lugar: 'sombrasC', luz: 'noche', mira: 'scC.cara', dy: 150, alto: 1000, mov: 'acercar', fuerza: 0.05 });
toma(49.95, { lugar: 'sombrasC', luz: 'noche', entre: ['scC', 'quanC'], alto: 1500, mov: 'acercar', fuerza: 0.04 });
// 12 · CTA
toma(53.1, { lugar: 'duelo2', luz: 'noche', mira: 'pixC.cara', dy: 330, alto: 1300, mov: 'acercar', fuerza: 0.04 });
// 13 · el bucle: vuelve la imagen 1
toma(DURA, { lugar: 'duelo', luz: 'noche', entre: ['sil', 'silH'], dy: 250, alto: 1500, mov: 'acercar', fuerza: 0.05, golpes: [55.4] });

let previo = 0;
const plan = tomas.map(({ fin, ...o }) => { const dura = +(fin - previo).toFixed(3); previo = fin; return { dura, ...o }; });

// ---------- personajes ----------
const entradaGlitch = (...inicios) => (t) => {
  let g = 0; for (const i of inicios) if (t >= i) g = Math.max(g, 1 - (t - i) / 0.55);
  return Math.max(0, g);
};
const respira = (k = 0) => (t) => ({ inclinar: Math.sin(t * 1.4 + k) * 1.5 });
// cae con gravedad (lento al empezar, rápido al final) y un pequeño rebote al tocar el suelo
const cae = (t0, y = 60) => (t) => {
  if (t <= t0) return { inclinar: Math.sin(t * 1.4) * 1.5 };
  const u = Math.min(1, (t - t0) / 0.4), g = u * u, d = t - t0 - 0.4;
  const rebote = d > 0 ? Math.exp(-d * 9) * Math.sin(d * 30) * 5 : 0;
  // se aplasta con el golpe y otra vez al tocar el suelo
  const aplasta = 0.12 * Math.exp(-(t - t0) * 12) + (d > 0 ? 0.15 * Math.exp(-d * 10) : 0);
  return { inclinar: 85 * g - rebote, dy: y * g, aplasta };
};
// embestida: se agacha y va atrás (anticipación), sale disparado estirándose y frena
const embiste = (t1, k = 0) => (t) => {
  const r = respira(k)(t), d = t - t1;
  if (d <= -0.3) return r;
  if (d < 0) { const u = Math.sin(((d + 0.3) / 0.3) * Math.PI / 2); return { ...r, dx: -40 * u, aplasta: 0.07 * u }; }
  const u = Math.min(1, d / 0.18);
  return { ...r, dx: -40 + 160 * (1 - (1 - u) ** 3), aplasta: d < 0.18 ? -0.1 : -0.1 * Math.exp(-(d - 0.18) * 10) };
};

function personajes() {
  const P = (id, lugar, def, x, y, escala, mira, extra = {}) => ({ id, lugar, def, x, y, escala, mira, ...extra });
  const L = [];
  // 1 · siluetas (también vuelven en 13)
  L.push(P('sil', 'duelo', silueta, 1450, 1730, 1.5, 1, { anim: respira(0) }));
  L.push(P('silH', 'duelo', siluetaHielo, 2050, 1730, 1.5, -1, { anim: respira(2) }));
  // 3 · la familia ante la casa
  L.push(P('hanzo', 'casa', hanzo, 1480, 1740, 1.5, 1, { caras: [{ desde: 0, cara: 'normal' }, { desde: 11.5, cara: 'feliz' }], poses: [{ desde: 0, pose: 'normal' }], anim: respira(0) }));
  L.push(P('esposa', 'casa', esposa, 1730, 1740, 1.5, 1, { caras: [{ desde: 0, cara: 'feliz' }], poses: [{ desde: 0, pose: 'normal' }], anim: respira(1) }));
  L.push(P('hijo', 'casa', hijo, 1950, 1745, 1.05, -1, { caras: [{ desde: 0, cara: 'feliz' }], poses: [{ desde: 0, pose: 'normal' }, { desde: 12.4, pose: 'arriba' }], anim: (t) => ({ salto: Math.abs(Math.sin(t * 4)) * 14 }) }));
  // 4 · Sub-Zero y Hanzo en el bosque helado
  L.push(P('sub', 'escarcha', subzero, 2050, 1720, 1.6, -1, { caras: [{ desde: 0, cara: 'enojo' }], poses: [{ desde: 0, pose: 'guardia' }, { desde: 15.2, pose: 'tiende' }, { desde: 16.0, pose: 'normal' }], anim: respira(1) }));
  L.push(P('hanzoE', 'escarcha', hanzo, 1350, 1720, 1.6, 1, { caras: [{ desde: 0, cara: 'enojo' }, { desde: 15.45, cara: 'susto' }], poses: [{ desde: 0, pose: 'guardia' }], anim: cae(15.5) }));
  // 5 · Pixel en la sala de recreativas
  L.push(P('pix', 'arcade', pixel, 1450, 1720, 1.9, 1, { caras: [{ desde: 0, cara: 'sorpresa' }], poses: [{ desde: 0, pose: 'encoge' }], habla: [PIXEL[0]],
    anim: (t) => ({ glitch: entradaGlitch(17.0)(t), dy: Math.sin(t * 2.4) * 14 }) }));
  // 6 · Scorpion sale del portal (aparece con un destello en 19.6)
  L.push(P('sc', 'portal', scorpion, 1700, 1760, 1.7, 1, { caras: [{ desde: 0, cara: 'enojo' }], poses: [{ desde: 0, pose: 'arriba' }, { desde: 22.0, pose: 'grita' }, { desde: 23.2, pose: 'brazos' }],
    anim: (t) => ({ dx: t < 19.6 ? 6000 : 0, salto: t > 19.6 && t < 20 ? 30 : 0 }) }));
  // 7 · Scorpion de espaldas ante la casa en ruinas
  L.push(P('scE', 'casaR', scorpionEspalda, 1150, 1740, 1.7, 1, { anim: respira(0.5) }));
  // 8 · torneo
  L.push(P('sc2', 'arena', scorpion, 1430, 1700, 1.6, 1, { caras: [{ desde: 0, cara: 'enojo' }], poses: [{ desde: 0, pose: 'guardia' }, { desde: 29.3, pose: 'grita' }, { desde: 30.3, pose: 'guardia' }, { desde: 32.8, pose: 'tiende' }, { desde: 33.6, pose: 'guardia' }], anim: embiste(32.8, 0) }));
  L.push(P('sz2', 'arena', subzero, 1970, 1700, 1.6, -1, { caras: [{ desde: 0, cara: 'enojo' }, { desde: 32.7, cara: 'susto' }], poses: [{ desde: 0, pose: 'guardia' }, { desde: 31.1, pose: 'cruza' }, { desde: 32.6, pose: 'retrocede' }], anim: cae(33.05) }));
  // 9 · Pixel en la arena
  L.push(P('pixA', 'arenaB', pixel, 1700, 1760, 1.9, 1, { caras: [{ desde: 0, cara: 'pensando' }], poses: [{ desde: 0, pose: 'pensar' }], habla: [PIXEL[1]],
    anim: (t) => ({ glitch: entradaGlitch(33.8)(t), dy: Math.sin(t * 2.4) * 14 }) }));
  // 10 · Sub-Zero "no fue él", el hechicero sube de las sombras y el flashback
  L.push(P('subI', 'escarchaB', subzero, 1700, 1720, 1.7, 1, { caras: [{ desde: 0, cara: 'sorpresa' }], poses: [{ desde: 0, pose: 'encoge' }], anim: respira(1) }));
  L.push(P('quan', 'sombrasA', quanchi, 1700, 1720, 1.8, 1, { caras: [{ desde: 0, cara: 'malvado' }], poses: [{ desde: 0, pose: 'normal' }, { desde: 39.0, pose: 'arriba' }],
    anim: (t) => ({ dy: 320 * (1 - frena(clamp((t - 38.5) / 0.7, 0, 1))) }) }));
  L.push(P('quanF', 'casaF', quanchi, 1500, 1720, 1.8, 1, { caras: [{ desde: 0, cara: 'malvado' }], poses: [{ desde: 0, pose: 'arriba' }, { desde: 41.2, pose: 'tiende' }], anim: (t) => ({ salto: 6 + Math.sin(t * 3) * 6 }) }));
  L.push(P('subF', 'casaF', siluetaHielo, 2000, 1720, 1.5, -1, { anim: respira(2) }));
  L.push(P('scS', 'sombrasB', scorpion, 1480, 1720, 1.7, 1, { caras: [{ desde: 0, cara: 'enojo' }], poses: [{ desde: 0, pose: 'normal' }, { desde: 43.6, pose: 'brazos' }], anim: respira(0) }));
  L.push(P('quanS', 'sombrasB', quanchi, 1980, 1720, 1.7, -1, { caras: [{ desde: 0, cara: 'malvado' }], poses: [{ desde: 0, pose: 'tiende' }], anim: respira(1) }));
  // 11 · Scorpion de espaldas y, detrás, el hechicero sonriendo
  L.push(P('scC', 'sombrasC', scorpionEspalda, 1450, 1800, 2.1, 1, { anim: respira(0.5) }));
  L.push(P('quanC', 'sombrasC', quanchi, 2050, 1560, 1.3, -1, { caras: [{ desde: 0, cara: 'malvado' }], poses: [{ desde: 0, pose: 'normal' }], anim: respira(1.5) }));
  // 12 · CTA: Pixel señala el botón de suscribirse
  L.push(P('pixC', 'duelo2', pixel, 1700, 1760, 1.9, -1, { caras: [{ desde: 0, cara: 'feliz' }], poses: [{ desde: 0, pose: 'senala' }], habla: [PIXEL[2]],
    anim: (t) => ({ glitch: entradaGlitch(49.95)(t), dy: Math.sin(t * 2.6) * 14 }) }));
  return L;
}

// ---------- chistes y letreros (encima de la pantalla) ----------
const rotulo = (x, y, texto, tam, color, extra = '', fuente = "'Arial Black', Arial") =>
  `<text x="${x}" y="${y}" text-anchor="middle" font-family="${fuente}" font-weight="900" font-size="${tam}" fill="${color}" stroke="${T}" stroke-width="${tam * 0.16}" paint-order="stroke" ${extra}>${texto}</text>`;
// letras de 8 bits: monoespaciadas, con sombra dura desplazada
const bit8 = (x, y, texto, tam, color) => {
  const f = "'Courier New', monospace";
  return `<text x="${x + tam * 0.06}" y="${y + tam * 0.06}" text-anchor="middle" font-family="${f}" font-weight="900" font-size="${tam}" letter-spacing="${tam * 0.08}" fill="#000" opacity=".8">${texto}</text>`
    + `<text x="${x}" y="${y}" text-anchor="middle" font-family="${f}" font-weight="900" font-size="${tam}" letter-spacing="${tam * 0.08}" fill="${color}" stroke="${T}" stroke-width="${tam * 0.1}" paint-order="stroke">${texto}</text>`;
};

function encima(t, W, H) {
  let s = '';
  // chiste 1: la vida de Hanzo baja a cero
  if (t >= 13.8 && t < 16.9) {
    const v = Math.max(0, 1 - frena(clamp((t - 14.6) / 0.9, 0, 1)));
    const bw = 620, x = (W - bw) / 2, y = H * 0.12, u = frena(clamp((t - 13.8) / 0.2, 0, 1));
    s += `<g opacity="${u}" font-family="'Arial Black', Arial" font-weight="900">
      <text x="${x}" y="${y - 18}" font-size="40" fill="#fff" stroke="${T}" stroke-width="8" paint-order="stroke">VIDA DE HANZO</text>
      <rect x="${x}" y="${y}" width="${bw}" height="46" rx="8" fill="#2a2a2a" stroke="${T}" stroke-width="8"/>
      <rect x="${x + 6}" y="${y + 6}" width="${Math.max(0, (bw - 12) * v)}" height="34" rx="4" fill="${v > 0.4 ? '#4cd964' : '#ff3b30'}"/></g>`;
  }
  // chiste 2: GAME OVER en 8 bits (parpadea)
  if (t >= 17.2 && t < 18.9) {
    const u = frena(clamp((t - 17.2) / 0.2, 0, 1)), on = Math.floor((t - 17.2) * 4) % 2 === 0;
    s += `<g transform="translate(${W / 2} ${H * 0.15}) scale(${0.6 + 0.4 * u})" opacity="${on ? 1 : 0.35}">${bit8(0, 0, 'GAME OVER', 120, '#ff3b30')}</g>`;
  }
  // destello de fuego al salir del portal y en el golpe del torneo
  for (const [a, b] of [[19.6, 19.95], [32.95, 33.4]]) if (t >= a && t < b) s += `<rect width="${W}" height="${H}" fill="#ff8a2a" opacity="${(0.55 * (1 - (t - a) / (b - a))).toFixed(2)}"/>`;
  // destello verde cuando sube el hechicero
  if (t >= 38.5 && t < 38.85) s += `<rect width="${W}" height="${H}" fill="#4cff9a" opacity="${(0.4 * (1 - (t - 38.5) / 0.35)).toFixed(2)}"/>`;
  // chiste 3: MISIÓN COMPLETADA que se rompe en pedazos
  if (t >= 34.4 && t < 36.0) {
    const u = frena(clamp((t - 34.4) / 0.2, 0, 1)), r = clamp((t - 35.3) / 0.7, 0, 1);
    const cx = W / 2, cy = H * 0.15, n = 6, ancho = 900, f = "'Courier New', monospace";
    let piezas = '';
    for (let i = 0; i < n; i++) {
      const x0 = -ancho / 2 + (i * ancho) / n, dir = i - (n - 1) / 2;
      const dx = dir * 160 * r, dy = (80 + (i % 3) * 90) * r * r * 3, rot = dir * 24 * r;
      piezas += `<g transform="translate(${dx.toFixed(0)} ${dy.toFixed(0)}) rotate(${rot.toFixed(1)} ${(x0 + ancho / n / 2).toFixed(0)} 0)" opacity="${(1 - r * r).toFixed(2)}"><clipPath id="mc${i}"><rect x="${x0}" y="-120" width="${ancho / n}" height="240"/></clipPath>
        <g clip-path="url(#mc${i})">${bit8(0, -20, 'MISIÓN', 100, '#4cd964')}${bit8(0, 80, 'COMPLETADA', 100, '#4cd964')}</g></g>`;
    }
    s += `<g transform="translate(${cx} ${cy}) scale(${0.6 + 0.4 * u})">${piezas}</g>`;
  }
  // CTA: SÍGUENOS en cian y flecha de píxeles hacia el botón de suscribirse (a la izquierda, abajo)
  if (t >= 50.1 && t < 53.1) {
    const u = frena(clamp((t - 50.1) / 0.25, 0, 1));
    s += `<g transform="translate(${W / 2} ${H * 0.13}) scale(${0.6 + 0.4 * u}) rotate(-3)" opacity="${u}">${rotulo(0, 0, 'SÍGUENOS', 128, CIAN)}</g>`;
    const b = Math.sin(t * 8) * 16;
    s += `<g transform="translate(${W * 0.16} ${H * 0.775 + b})" opacity="${u}" stroke="${T}" stroke-width="7" stroke-linejoin="round">
      <path d="M-34 -50 L34 -50 L34 0 L66 0 L0 64 L-66 0 L-34 0 Z" fill="${CIAN}"/></g>`;
  }
  return s;
}

export default function config() {
  return {
    lugares: {
      duelo, duelo2: duelo, cartel, arcade: arcade({ desde: 17.12 }), casa: casa(), casaR: casa({ ruinas: true }), casaF: casa({ fuego: true }),
      escarcha, escarchaB: escarcha, portal: portal({ desde: 18.95 }), arena, arenaB: arena, sombrasA: sombras, sombrasB: sombras, sombrasC: sombras,
    },
    personajes: personajes(),
    plan,
    luz: 'noche',
    palabras,
    efectos: [
      { tipo: 'silencio', t: 0, dura: 2.5 },
      { tipo: 'tenso', t: 2.5, dura: 14.4 },
      { tipo: 'silencio', t: 17.0, dura: 2.0 },
      { tipo: 'tenso', t: 19.0, dura: 14.7 },
      { tipo: 'silencio', t: 33.8, dura: 2.3 },
      { tipo: 'tenso', t: 38.4, dura: 11.5 },
      { tipo: 'silencio', t: 49.95, dura: 7.6 },
      ...[17.0, 33.8, 49.95].map((t) => ({ tipo: 'bit8', t: t - 0.02, dura: 0.5, vol: 0.6 })),
      ...[1.85, 5.5, 15.5, 23.3, 28.05, 33.0, 39.1, 44.5, 55.4].map((t) => ({ tipo: 'golpe', t, vol: 0.7 })),
      { tipo: 'explosion', t: 19.6, vol: 0.6 }, { tipo: 'espadas', t: 31.6, dura: 1.5, vol: 0.5 }, { tipo: 'trueno', t: 38.45, dura: 2, vol: 0.5 },
    ],
    encima,
    voz: A + 'voz.wav',
    dura: DURA,
  };
}
