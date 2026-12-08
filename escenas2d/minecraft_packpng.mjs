// pack.png (Minecraft) · Short (~66 s). Paisaje y personajes de diseño propio; nada oficial de Minecraft.
// Voz: assets/minecraft_packpng/voz.wav · tiempos: tiempos.json · guion: historias/minecraft_packpng.md
import { readFileSync } from 'node:fs';
import { mundo, lista, calendario, huerto, sala, pantalla, dudas, reconstruccion, comparar } from '../motor2d/lugares/packpng.mjs';
import { youtuber, voluntario } from '../motor2d/personajes/packpng.mjs';
import { clamp, frena, T } from '../motor2d/util.mjs';

const A = 'assets/minecraft_packpng/';
const DURA = 66.0;

// palabras clave en rojo (segundo en que empieza cada una)
const ROJAS = [0.5, 2.2, 5.5, 9.8, 14.3, 17.3, 19.6, 22.1, 26.9, 32.7, 36.1, 40.8, 47.7, 50.1, 51.9, 55.5, 58.9, 60.4, 63.9];
const palabras = JSON.parse(readFileSync(A + 'tiempos.json', 'utf-8')).palabras.map((p) => ({ t: p.ini, w: p.palabra, clave: ROJAS.some((r) => Math.abs(p.ini - r) < 0.15) }));

// ---------- tomas (segundo en que TERMINA cada una) ----------
const tomas = [];
const toma = (fin, o) => tomas.push({ fin, ...o });
toma(1.5, { lugar: 'mundo', mira: 'nube', alto: 950, mov: 'acercar', fuerza: 0.08, zooms: [0.5] });
toma(3.05, { lugar: 'mundo', mira: 'centro', alto: 1920, mov: 'alejar', fuerza: 0.06, zooms: [2.2] });
toma(4.85, { lugar: 'lista', mira: 'centro', alto: 1850, mov: 'bajar', fuerza: 0.06 });
toma(6.5, { lugar: 'lista', mira: 'icono', alto: 1650, mov: 'acercar', fuerza: 0.06, zooms: [5.5] });
toma(9.6, { lugar: 'lista', mira: 'centro', alto: 1750, mov: 'subir', fuerza: 0.1 });
toma(11.0, { lugar: 'mundo', mira: 'colina', dx: 200, alto: 1500, mov: 'acercar', fuerza: 0.07 });
toma(12.85, { lugar: 'mundo', mira: 'cascada', dy: 100, alto: 1200, mov: 'subir', fuerza: 0.1 });
toma(14.15, { lugar: 'calendario', mira: 'hoja', dy: 150, alto: 1400, mov: 'acercar', fuerza: 0.08, golpe: true });
toma(15.7, { lugar: 'dudas', mira: 'muro', alto: 1700, mov: 'acercar', fuerza: 0.1, zooms: [14.3] });
toma(17.2, { lugar: 'huerto', mira: 'semilla', alto: 900, mov: 'acercar', fuerza: 0.06 });
toma(18.7, { lugar: 'huerto', mira: 'arbol', alto: 1300, mov: 'alejar', fuerza: 0.08 });
toma(20.85, { lugar: 'huerto', mira: 'numeros', dy: 250, alto: 1920, mov: 'subir', fuerza: 0.08, zooms: [19.6] });
toma(23.45, { lugar: 'contador', mira: 'monitor', alto: 1920, mov: 'acercar', fuerza: 0.1, zooms: [22.1] });
toma(26.85, { lugar: 'salaY', mira: 'yt.cara', dy: 120, alto: 1150, mov: 'acercar', fuerza: 0.06 });
toma(29.25, { lugar: 'salaV', mira: 'v1', alto: 1750, mov: 'acercar', fuerza: 0.05 });
toma(31.05, { lugar: 'salaP', mira: 'pantallas', alto: 1500, mov: 'deslizar', fuerza: 0.1 });
toma(33.55, { lugar: 'recon', mira: 'centro', alto: 1850, mov: 'acercar', fuerza: 0.05 });
toma(35.1, { lugar: 'recon', mira: 'bloques', alto: 1750, mov: 'acercar', fuerza: 0.06 });
toma(36.8, { lugar: 'pistas', mira: 'nube', alto: 1550, mov: 'acercar', fuerza: 0.06, zooms: [36.1] });
toma(40.35, { lugar: 'pistas', mira: 'centro', alto: 1750, mov: 'bajar', fuerza: 0.08 });
toma(42.75, { lugar: 'pistas', mira: 'cascada', dx: 320, dy: 80, alto: 1350, mov: 'acercar', fuerza: 0.06, zooms: [40.8] });
toma(45.75, { lugar: 'comparar', mira: 'centro', alto: 1650, mov: 'acercar', fuerza: 0.05 });
toma(48.55, { lugar: 'comparar', mira: 'abajo', dy: -120, alto: 1750, mov: 'fijo', fuerza: 0.06, zooms: [47.7] });
toma(51.05, { lugar: 'meses', mira: 'hoja', dy: 320, alto: 1650, mov: 'acercar', fuerza: 0.08 });
toma(53.65, { lugar: 'barra', mira: 'monitor', dy: 170, alto: 1500, mov: 'acercar', fuerza: 0.12 });
toma(55.45, { lugar: 'numero', mira: 'monitor', alto: 1920, mov: 'acercar', fuerza: 0.06 });
toma(57.2, { lugar: 'numero', mira: 'monitor', alto: 1750, mov: 'acercar', fuerza: 0.08, zooms: [55.7] });
toma(60.35, { lugar: 'fin', mira: 'centro', dx: 150, altoDesde: 1100, alto: 1920, mov: 'fijo', zooms: [58.9] });
toma(62.5, { lugar: 'salaF', mira: 'f1', alto: 1750, mov: 'acercar', fuerza: 0.05 });
toma(64.0, { lugar: 'mundo', mira: 'centro', alto: 1920, mov: 'acercar', fuerza: 0.06 });
toma(DURA, { lugar: 'mundo', mira: 'nube', alto: 950, mov: 'alejar', fuerza: 0.08, corteSeco: true });
let previo = 0;
const plan = tomas.map(({ fin, ...o }) => { const dura = +(fin - previo).toFixed(3); previo = fin; return { dura, ...o }; });

// ---------- personajes ----------
const P = (id, lugar, def, x, escala, extra = {}) => ({ id, lugar, def, x, y: 1760, escala, mira: 1, ...extra });
const salta = (k, desde = 0) => (t) => ({ salto: t > desde ? Math.abs(Math.sin((t - desde) * 7 + k)) * 40 : 0, aplasta: t > desde ? 0.05 * Math.cos((t - desde) * 14 + 2 * k) : 0 });
const V = [voluntario(0), voluntario(1), voluntario(2)];
const personajes = [
  P('yt', 'salaY', youtuber, 1700, 1.7, { caras: [{ desde: 0, cara: 'feliz' }, { desde: 25.8, cara: 'sorpresa' }], habla: [],
    poses: [{ desde: 0, pose: 'normal' }, { desde: 24.6, pose: 'explica' }, { desde: 25.8, pose: 'arriba' }] }),
  ...[0, 1, 2].map((i) => P('v' + i, 'salaV', V[i], 1400 + i * 300, 1.25, { y: 1520, mira: i === 2 ? -1 : 1, fase: i,
    caras: [{ desde: 0, cara: 'feliz' }], poses: [{ desde: 0, pose: 'normal' }, { desde: 27.2 + i * 0.4, pose: 'arriba' }, { desde: 28.6 + i * 0.2, pose: 'senala' }] })),
  P('triste', 'meses', V[2], 1700, 1.5, { y: 1800, caras: [{ desde: 0, cara: 'pensando' }, { desde: 50.0, cara: 'triste' }],
    poses: [{ desde: 0, pose: 'normal' }, { desde: 48.9, pose: 'rasca' }, { desde: 50.1, pose: 'encoge' }] }),
  ...[0, 1, 2].map((i) => P('c' + i, 'fin', V[i], 1650 + i * 300, 1.0, { y: 1660, mira: i === 2 ? -1 : 1, fase: i,
    caras: [{ desde: 0, cara: 'feliz' }], poses: [{ desde: 0, pose: 'arriba' }], anim: salta(i * 1.3, 58.9) })),
  ...[0, 1, 2].map((i) => P('f' + i, 'salaF', V[i], 1400 + i * 300, 1.25, { y: 1520, fase: i, mira: i === 2 ? -1 : 1,
    caras: [{ desde: 0, cara: 'feliz' }], poses: [{ desde: 0, pose: 'normal' }, { desde: 60.5 + i * 0.15, pose: i === 2 ? 'senala' : 'senalaIzq' }] })),
];

// ---------- letreros de pantalla ----------
const rotulo = (x, y, s, tam, color = '#fff') => `<text x="${x}" y="${y}" text-anchor="middle" font-family="Arial Black, Arial" font-weight="900" font-size="${tam}" fill="${color}" stroke="${T}" stroke-width="${tam * 0.16}" stroke-linejoin="round" paint-order="stroke">${s}</text>`;
const cartel = (t, a, b, W, H, texto, tam, color, alto = 0.14) => {
  if (t < a || t >= b) return '';
  const u = frena(clamp((t - a) / 0.22, 0, 1));
  return `<g transform="translate(${W / 2} ${H * alto}) scale(${0.5 + 0.5 * u + 0.08 * Math.sin(u * Math.PI)}) rotate(-2)" opacity="${u}">${rotulo(0, 0, texto, tam, color)}</g>`;
};
function encima(t, W, H) {
  let s = '';
  // marco de foto sobre el cielo: "una foto"
  if (t >= 0.9 && t < 1.5) {
    const u = frena((t - 0.9) / 0.2), m = 60 + 200 * (1 - u);
    s += `<g fill="none" stroke="#fffaf0" stroke-width="46"><rect x="${m}" y="${H * 0.18 + m}" width="${W - 2 * m}" height="${H * 0.5 - 2 * m}"/></g>`;
  }
  s += cartel(t, 5.5, 6.5, W, H, 'pack.png', 110, '#fff', 0.33);
  s += cartel(t, 9.8, 11.0, W, H, 'MINECRAFT', 120, '#7ae0a0');
  s += cartel(t, 19.2, 20.85, W, H, '18.000.000.000.000.000.000', 58, '#f0c858');
  s += cartel(t, 22.1, 23.45, W, H, 'BILLONES', 130, '#ff3b30');
  s += cartel(t, 24.9, 26.85, W, H, '2020 · SalC1', 100, '#fff');
  s += cartel(t, 29.8, 31.05, W, H, 'Minecraft@Home', 96, '#7ae0a0', 0.3);
  s += cartel(t, 54.5, 55.45, W, H, '5 DE SEPTIEMBRE', 92, '#f0c858');
  s += cartel(t, 50.1, 51.05, W, H, 'SIN SEÑAL', 130, '#ff3b30', 0.47);
  // destellos: punto exacto, coincide y el mundo vuelve
  for (const [a, color] of [[47.7, '#4cd964'], [55.7, '#fff0a0'], [57.2, '#ffffff']]) if (t >= a && t < a + 0.35) s += `<rect width="${W}" height="${H}" fill="${color}" opacity="${(0.7 * (1 - (t - a) / 0.35)).toFixed(2)}"/>`;
  // CTA
  if (t >= 60.4 && t < 62.5) {
    s += cartel(t, 60.4, 62.5, W, H, 'SÍGUENOS', 140, '#ff3b30', 0.31);
    const b = Math.sin(t * 8) * 16, u = frena(clamp((t - 60.4) / 0.25, 0, 1));
    s += `<g transform="translate(${W * 0.16} ${H * 0.775 + b})" opacity="${u}" stroke="${T}" stroke-width="7" stroke-linejoin="round"><path d="M-34 -50 L34 -50 L34 0 L66 0 L0 64 L-66 0 L-34 0 Z" fill="#ff3b30"/></g>`;
  }
  return s;
}

export default function config() {
  const m = mundo(), s = sala;
  return {
    lugares: {
      mundo: m, lista, calendario: calendario(), dudas, huerto: huerto({ desde: 15.7 }), contador: pantalla({ modo: 'contador', desde: 20.9, hasta: 23.4 }),
      salaY: s, salaV: s, salaP: s, salaF: s, recon: reconstruccion({ desde: 31.2, hasta: 34.6 }), pistas: mundo({ pistasDesde: 36.0, aguaDesde: 40.7 }),
      comparar: comparar({ desde: 42.8, acierto: 47.7 }), meses: calendario({ meses: [48.5, 50.1] }), barra: pantalla({ modo: 'barra', desde: 51.1, hasta: 53.6 }),
      numero: pantalla({ modo: 'numero', desde: 54.5, hasta: 56.4 }), fin: mundo(),
    },
    personajes,
    plan,
    luz: 'dia',
    palabras,
    efectos: [
      ...[0.5, 5.5, 14.3, 19.6, 36.1, 40.8, 50.1].map((t) => ({ tipo: 'golpe', t, vol: 0.5 })),
      ...[47.7, 55.7].map((t) => ({ tipo: 'campana', t, vol: 0.6 })),
      ...[31.3, 31.9, 32.5, 33.1, 33.7, 34.3].map((t) => ({ tipo: 'bit8', t, dura: 0.2, vol: 0.35 })),
      { tipo: 'explosion', t: 57.2, vol: 0.4 },
    ],
    encima,
    voz: A + 'voz.wav',
    dura: DURA,
  };
}
