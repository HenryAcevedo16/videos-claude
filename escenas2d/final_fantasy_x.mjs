// Final Fantasy X · Short completo (59 s). Todo de diseño propio (nada oficial).
// Voz: assets/final_fantasy_x/voz.wav · tiempos: tiempos.json · guion y tiempos: historias/final_fantasy_x.md
import { readFileSync } from 'node:fs';
import { aldea, mar, consola, mapa, zanarkand, plaza, abismo, costa, templo, llanura } from '../motor2d/lugares/ffx.mjs';
import { yuYevon, invocador, aldeano, sacerdote } from '../motor2d/personajes/ffx.mjs';
import { pixel } from '../motor2d/personajes/pixel.mjs';
import { clamp, frena, T } from '../motor2d/util.mjs';

const A = 'assets/final_fantasy_x/';
const CIAN = '#2fd6ea';
const DURA = 59.0;

// ---------- letras: palabras clave en rojo, líneas de Pixel en cian ----------
const CLAVES = ['monstruo', 'videojuego', 'máquinas', 'invocadores', 'perdiendo', 'piedra', 'viva', 'soñar', 'sinh', 'destruía', 'yevon',
  'castigo', 'sacrificaban', 'volvía', 'síguenos'];
const PIXEL = [[18.4, 20.7], [39.8, 42.0], [52.5, 55.4]];
const norm = (w) => w.toLowerCase().replace(/[.,:;!?¿¡…]/g, '');
const palabras = JSON.parse(readFileSync(A + 'tiempos.json', 'utf-8')).palabras.map((p) => {
  const n = norm(p.palabra);
  const esPixel = PIXEL.some(([a, b]) => p.ini >= a && p.ini < b);
  const solo = { yevon: [36, 37], sinh: [29, 30], invocadores: [14, 16] };
  const clave = CLAVES.includes(n) && (!solo[n] || (p.ini >= solo[n][0] && p.ini < solo[n][1]));
  return { t: p.ini, w: n === 'mil' ? '1.000' : p.palabra, clave: clave || n === 'síguenos', color: esPixel ? CIAN : undefined };
});

// ---------- tiempos de las tomas (segundo en que TERMINA cada una) ----------
const tomas = [];
const toma = (fin, o) => tomas.push({ fin, ...o });

// 1 · pueblo de rodillas y la sombra del monstruo
toma(2.4, { lugar: 'aldea', luz: 'atardecer', mira: 'pueblo', alto: 1150, mov: 'acercar', fuerza: 0.05 });
toma(5.3, { lugar: 'aldea', luz: 'noche', desde: 'pueblo', mira: 'sombra', alto: 1700, mov: 'deslizar', golpes: [3.62] });
// 2 · cartel y consola
toma(7.7, { lugar: 'mar', luz: 'noche', mira: 'cartel', altoDesde: 1900, alto: 1700, mov: 'fijo' });
toma(10.25, { lugar: 'consola', luz: 'noche', mira: 'consola', altoDesde: 1500, alto: 1000, mov: 'fijo' });
// 3 · mapa: Bevelle contra Zanarkand
toma(12.5, { lugar: 'mapa', luz: 'pergamino', mira: 'todo', alto: 1900, mov: 'acercar', fuerza: 0.05 });
toma(14.1, { lugar: 'mapa', luz: 'pergamino', mira: 'bevelle', alto: 1150, mov: 'acercar', fuerza: 0.06 });
toma(15.75, { lugar: 'mapa', luz: 'pergamino', mira: 'zanarkand', alto: 1150, mov: 'acercar', fuerza: 0.06 });
// 4 · Zanarkand en llamas
toma(17.35, { lugar: 'zan', luz: 'atardecer', mira: 'ciudad', dy: -150, alto: 1700, mov: 'acercar', fuerza: 0.05, golpes: [16.62] });
toma(18.35, { lugar: 'zan', luz: 'atardecer', mira: 'calle', dy: -120, alto: 1300, mov: 'fijo' });
// 5 · Pixel (¿Y no podían darle a reiniciar?)
toma(20.75, { lugar: 'pix', luz: 'interior', mira: 'pixel.cara', dy: 200, alto: 1150, mov: 'acercar', fuerza: 0.05 });
// 6 · Yu Yevon y la piedra viva
toma(23.0, { lugar: 'plaza', luz: 'noche', mira: 'yu.cara', alto: 760, mov: 'acercar', fuerza: 0.05 });
toma(25.4, { lugar: 'plaza', luz: 'noche', desde: 'izq', mira: 'der', alto: 1500, mov: 'deslizar' });
toma(27.1, { lugar: 'plaza', luz: 'noche', desde: 'estatuas', mira: 'ciudad', alto: 1500, mov: 'deslizar' });
// 7 · se forma Sinh
toma(29.55, { lugar: 'abismoA', luz: 'noche', mira: 'criatura', altoDesde: 900, alto: 1900, mov: 'fijo', golpes: [29.26] });
// 8 · Yu Yevon se pierde dentro
toma(31.6, { lugar: 'abismoA', luz: 'noche', mira: 'pecho', alto: 800, mov: 'acercar', fuerza: 0.06 });
toma(33.6, { lugar: 'abismoB', luz: 'susto', mira: 'ojos', alto: 560, mov: 'acercar', fuerza: 0.08, golpes: [32.72] });
// 9 · la costa arrasada y el templo
toma(36.0, { lugar: 'costa', luz: 'atardecer', desde: 'criatura', mira: 'pueblo', alto: 1500, mov: 'deslizar' });
toma(37.75, { lugar: 'templo', luz: 'calido', mira: 'simbolo', alto: 1150, mov: 'acercar', fuerza: 0.06 });
toma(39.7, { lugar: 'templo', luz: 'calido', mira: 'altar', alto: 1500, mov: 'acercar', fuerza: 0.05 });
// 10 · Pixel otra vez
toma(42.1, { lugar: 'pix', luz: 'interior', mira: 'pixel.cara', dy: 150, altoDesde: 1500, alto: 1150, mov: 'fijo' });
// 11 · los invocadores, la caída y la vuelta del monstruo
toma(43.9, { lugar: 'llanura', luz: 'atardecer', mira: 'inv0.cara', alto: 800, mov: 'acercar', fuerza: 0.05 });
toma(45.4, { lugar: 'llanura', luz: 'atardecer', mira: 'suelo', alto: 1500, mov: 'deslizar', dx: 400 });
toma(46.55, { lugar: 'llanura', luz: 'atardecer', mira: 'inv0.cara', alto: 760, mov: 'acercar', fuerza: 0.06 });
toma(48.0, { lugar: 'llanura', luz: 'tormenta', mira: 'criatura', alto: 1500, mov: 'fijo', golpes: [46.6], sacudida: 0.5 });
toma(50.3, { lugar: 'llanura', luz: 'tormenta', mira: 'cabeza', alto: 1000, mov: 'acercar', fuerza: 0.08, golpes: [48.16] });
toma(52.4, { lugar: 'llanura', luz: 'tormenta', mira: 'criatura', altoDesde: 1100, alto: 1800, mov: 'fijo' });
// 12 · CTA
toma(55.57, { lugar: 'templo', luz: 'calido', mira: 'pixelC.cara', dx: 0, dy: 330, alto: 1300, mov: 'acercar', fuerza: 0.04 });
// 13 · el bucle: vuelve el pueblo
toma(56.9, { lugar: 'aldea', luz: 'atardecer', mira: 'pueblo', alto: 1150, mov: 'fijo' });
toma(DURA, { lugar: 'aldea', luz: 'noche', mira: 'sombra', alto: 1500, mov: 'acercar', fuerza: 0.06, golpes: [57.0] });

let previo = 0;
const plan = tomas.map(({ fin, ...o }) => { const dura = +(fin - previo).toFixed(3); previo = fin; return { dura, ...o }; });

// ---------- personajes ----------
const PX = { x: 1700, y: 1700, escala: 2.2 };
const entradaGlitch = (...inicios) => (t) => {
  let g = 0; for (const i of inicios) if (t >= i) g = Math.max(g, 1 - (t - i) / 0.55);
  return Math.max(0, g);
};

function personajes() {
  const L = [];
  // aldea: aldeanos de rodillas rezando
  [1150, 1380, 1620, 1850, 2090, 2320].forEach((x, i) => L.push({
    id: `ald${i}`, lugar: 'aldea', def: aldeano(i), x, y: 1700 + (i % 2) * 70, escala: 1.5, mira: i < 3 ? 1 : -1,
    caras: [{ desde: 0, cara: 'triste' }, { desde: 3.5, cara: 'susto' }], poses: [{ desde: 0, pose: 'reza' }],
    anim: (t) => ({ inclinar: 4 + Math.sin(t * 1.6 + i) * 3 }),
  }));
  // Zanarkand en llamas: los invocadores retroceden
  [1500, 1800, 2100, 2400].forEach((x, i) => L.push({
    id: `retro${i}`, lugar: 'zan', def: invocador(i), x, y: 1700 + (i % 2) * 60, escala: 1.4, mira: 1,
    caras: [{ desde: 0, cara: 'susto' }], poses: [{ desde: 0, pose: 'marcha' }],
    camina: [{ desde: 17.35, hasta: 18.35, a: x + 450 }],
  }));
  // Pixel en la consola (dos apariciones)
  L.push({ id: 'pixel', lugar: 'pix', def: pixel, ...PX, mira: 1,
    caras: [{ desde: 0, cara: 'susto' }, { desde: 39.7, cara: 'pensando' }],
    poses: [{ desde: 0, pose: 'encoge' }, { desde: 39.7, pose: 'pensar' }],
    habla: [PIXEL[0], PIXEL[1]],
    anim: (t) => ({ glitch: entradaGlitch(18.35, 39.7)(t), dy: Math.sin(t * 2.4) * 14 }) });
  // plaza: Yu Yevon alza las manos
  L.push({ id: 'yu', lugar: 'plaza', def: yuYevon, x: 1700, y: 1660, escala: 1.8, mira: 1,
    caras: [{ desde: 0, cara: 'triste' }, { desde: 22.6, cara: 'malvado' }],
    poses: [{ desde: 0, pose: 'normal' }, { desde: 23.0, pose: 'alza' }],
    anim: (t) => ({ salto: t > 23.0 ? 8 + Math.sin(t * 3) * 8 : 0 }) });
  // abismo: Yu Yevon dentro del pecho de la criatura
  for (const [lug, id] of [['abismoA', 'yuA'], ['abismoB', 'yuB']]) L.push({ id, lugar: lug, def: yuYevon, x: 1700, y: 1500, escala: 1.0, mira: 1,
    caras: [{ desde: 0, cara: 'sorpresa' }, { desde: 30.4, cara: 'triste' }, { desde: 31.7, cara: 'malvado' }],
    poses: [{ desde: 0, pose: 'alza' }, { desde: 30.4, pose: 'normal' }],
    anim: (t) => ({ salto: 20 + Math.sin(t * 2) * 12 }) });
  // templo: sacerdotes y fieles rezando
  [1330, 2070].forEach((x, i) => L.push({ id: `sac${i}`, lugar: 'templo', def: sacerdote, x, y: 1560, escala: 1.25, mira: i ? -1 : 1,
    caras: [{ desde: 0, cara: 'normal' }], poses: [{ desde: 0, pose: i ? 'arriba' : 'reza' }] }));
  [1000, 1250, 1500, 1900, 2150, 2400].forEach((x, i) => L.push({ id: `fiel${i}`, lugar: 'templo', def: aldeano(i + 1), x, y: 1780 + (i % 2) * 90, escala: 1.35, mira: i < 3 ? 1 : -1,
    caras: [{ desde: 0, cara: 'triste' }], poses: [{ desde: 0, pose: 'reza' }], anim: (t) => ({ inclinar: 4 + Math.sin(t * 1.5 + i) * 3 }) }));
  // llanura: invocadores
  [1000, 1300, 2300].forEach((x, i) => L.push({
    id: `inv${i}`, lugar: 'llanura', def: invocador(i + 2), x, y: 1700 + (i % 2) * 60, escala: 1.5, mira: x < 1700 ? 1 : -1,
    caras: [{ desde: 0, cara: 'enojo' }, { desde: 46.6, cara: 'triste' }],
    poses: i === 0 ? [{ desde: 0, pose: 'normal' }, { desde: 45.4, pose: 'alza' }, { desde: 46.7, pose: 'susto' }] : [{ desde: 0, pose: 'marcha' }, { desde: 45.4, pose: 'alza' }],
    camina: i === 0 ? [] : [{ desde: 43.9, hasta: 45.4, a: x + (x < 1700 ? 300 : -300) }],
    anim: i === 0 ? (t) => ({ inclinar: t > 46.7 ? Math.min(80, (t - 46.7) * 200) : 0, dy: t > 46.7 ? 60 : 0 }) : undefined,
  }));
  // CTA en el templo: Pixel señala el botón de suscribirse
  L.push({ id: 'pixelC', lugar: 'templo', def: pixel, x: 1700, y: 1450, escala: 1.9, mira: -1,
    caras: [{ desde: 0, cara: 'feliz' }], poses: [{ desde: 0, pose: 'senala' }], habla: [PIXEL[2]],
    anim: (t) => ({ glitch: entradaGlitch(52.4)(t), dy: Math.sin(t * 2.6) * 14 }) });
  return L;
}

// ---------- chistes y letreros (encima de la pantalla) ----------
const rotulo = (x, y, texto, tam, color, extra = '') =>
  `<text x="${x}" y="${y}" text-anchor="middle" font-family="'Arial Black', Arial" font-weight="900" font-size="${tam}" fill="${color}" stroke="${T}" stroke-width="${tam * 0.16}" paint-order="stroke" ${extra}>${texto}</text>`;

function encima(t, W, H) {
  let s = '';
  // chiste 1: "PRESS START" parpadea sobre la consola
  if (t >= 8.2 && t < 10.2) {
    const on = Math.floor((t - 8.2) * 3) % 2 === 0;
    s += `<g opacity="${on ? 1 : 0.15}">${rotulo(W / 2, H * 0.16, 'PRESS START', 96, CIAN)}</g>`;
  }
  // chiste 2: la vida de Zanarkand baja a casi cero
  if (t >= 15.9 && t < 18.3) {
    const v = Math.max(0.03, 1 - frena(clamp((t - 15.95) / 2.2, 0, 1)) * 0.97);
    const bw = 620, x = (W - bw) / 2, y = H * 0.12;
    s += `<g font-family="'Arial Black', Arial" font-weight="900">
      <text x="${x}" y="${y - 18}" font-size="40" fill="#fff" stroke="${T}" stroke-width="8" paint-order="stroke">VIDA DE ZANARKAND</text>
      <rect x="${x}" y="${y}" width="${bw}" height="46" rx="8" fill="#2a2a2a" stroke="${T}" stroke-width="8"/>
      <rect x="${x + 6}" y="${y + 6}" width="${(bw - 12) * v}" height="34" rx="4" fill="${v > 0.4 ? '#4cd964' : '#ff3b30'}"/></g>`;
  }
  // chiste 3: menú "CONTINUAR" con el NO ya elegido (Pixel pregunta por reiniciar)
  if (t >= 19.3 && t < 20.7) {
    const u = frena(clamp((t - 19.3) / 0.2, 0, 1));
    s += `<g transform="translate(${W / 2} ${H * 0.16}) scale(${u})">
      <rect x="-330" y="-100" width="660" height="230" rx="22" fill="#1b1b1f" opacity=".9" stroke="${CIAN}" stroke-width="8"/>
      ${rotulo(0, -30, '¿CONTINUAR?', 70, '#fff')}
      <text x="-130" y="80" text-anchor="middle" font-family="'Arial Black', Arial" font-weight="900" font-size="64" fill="#888">SÍ</text>
      <text x="130" y="80" text-anchor="middle" font-family="'Arial Black', Arial" font-weight="900" font-size="64" fill="#ff3b30">▶ NO</text></g>`;
  }
  // chiste 4: contador de intentos del monstruo
  if (t >= 48.2 && t < 50.4) {
    const u = frena(clamp((t - 48.2) / 0.2, 0, 1)), n = Math.round(1000 * frena(clamp((t - 48.3) / 0.9, 0, 1)));
    s += `<g transform="translate(${W / 2} ${H * 0.14}) scale(${0.7 + 0.3 * u})" opacity="${u}">
      <rect x="-330" y="-90" width="660" height="190" rx="22" fill="#1b1b1f" opacity=".88"/>
      ${rotulo(0, -20, 'INTENTO', 56, '#fff')}${rotulo(0, 70, '#' + n.toLocaleString('es-ES'), 96, '#ff3b30')}</g>`;
  }
  // CTA: SÍGUENOS en cian y flecha de píxeles hacia el botón de suscribirse (a la izquierda, abajo)
  if (t >= 52.5 && t < 55.5) {
    const u = frena(clamp((t - 52.5) / 0.25, 0, 1));
    s += `<g transform="translate(${W / 2} ${H * 0.13}) scale(${0.6 + 0.4 * u}) rotate(-3)" opacity="${u}">${rotulo(0, 0, 'SÍGUENOS', 128, CIAN)}</g>`;
    const b = Math.sin(t * 8) * 16;
    s += `<g transform="translate(${W * 0.16} ${H * 0.775 + b})" opacity="${u}" stroke="${T}" stroke-width="7" stroke-linejoin="round">
      <path d="M-34 -50 L34 -50 L34 0 L66 0 L0 64 L-66 0 L-34 0 Z" fill="${CIAN}"/></g>`;
  }
  // el video termina con el monstruo y vuelve al pueblo
  return s;
}

export default function config() {
  return {
    lugares: {
      aldea: aldea(), mar, consola, pix: consola, mapa: mapa({ desde: 10.25 }), zan: zanarkand({ llamas: true }),
      plaza: plaza({ desde: 22.6 }), abismoA: abismo({ desde: 27.1, ojos: 'apagados' }), abismoB: abismo({ desde: 27.1, ojos: 'rojos' }),
      costa: costa(), templo, llanura: llanura({ caeEn: 46.6, vuelveEn: 48.1 }),
    },
    personajes: personajes(),
    plan,
    luz: 'noche',
    palabras,
    efectos: [
      { tipo: 'silencio', t: 0, dura: 3.4 },
      { tipo: 'tenso', t: 3.4, dura: 14.9 },
      { tipo: 'silencio', t: 18.35, dura: 2.4 },
      { tipo: 'tenso', t: 27.1, dura: 6.5 },
      { tipo: 'silencio', t: 39.7, dura: 2.4 },
      { tipo: 'tenso', t: 46.4, dura: 6 },
      { tipo: 'silencio', t: 55.57, dura: 3.5 },
      ...[18.33, 39.68, 52.39].map((t) => ({ tipo: 'bit8', t, dura: 0.5, vol: 0.6 })),
      ...[3.55, 16.55, 29.2, 32.65, 48.1, 56.95].map((t) => ({ tipo: 'golpe', t, vol: 0.7 })),
      { tipo: 'campana', t: 36.3, dura: 3, vol: 0.4 },
      { tipo: 'explosion', t: 46.6, vol: 0.7 },
      { tipo: 'trueno', t: 34.0, dura: 2.5, vol: 0.5 },
    ],
    encima,
    voz: A + 'voz.wav',
    dura: DURA,
  };
}
