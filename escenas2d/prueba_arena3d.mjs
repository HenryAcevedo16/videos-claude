// PRUEBA 2.5D (5 s, segundos 28,75–33,75 del Short de Scorpion): la arena como decorado de papel en 3D
// y UN solo plano continuo que sigue la acción. Grabar:
//   node motor2d/grabar.mjs escenas2d/prueba_arena3d.mjs short salidas/prueba_3d/arena3d.mp4 --desde 28.75 --hasta 33.75
import { crearEscena3d } from '../motor2d/escena3d.mjs';
import { arena, antorcha, chispas } from '../motor2d/lugares/scorpion.mjs';
import { scorpion, subzero } from '../motor2d/personajes/scorpion.mjs';
import { DEFS, niebla, humo } from '../motor2d/textura.mjs';
import { T, azarFijo, clamp, suave } from '../motor2d/util.mjs';
import scorpionShort from './scorpion.mjs';

const G = 1700;                 // altura del suelo (y crece hacia abajo)
const C = [1700, G, 0];         // centro de la arena
const IMPACTO = 32.62;          // "Y…": el golpe
const capa = (n) => arena.capas.find((c) => c.nombre === n).dibujar;

// ---------- movimiento de los personajes ----------
const respira = (k) => (t) => ({ inclinar: Math.sin(t * 1.4 + k) * 1.5 });
// embestida: se agacha y va atrás (anticipación), corre acelerando estirado, choca aplastándose
const embiste = (tA, tB, tI) => (t) => {
  if (t < tA) return respira(0)(t);
  if (t < tB) { const u = Math.sin(((t - tA) / (tB - tA)) * Math.PI / 2); return { inclinar: -7 * u, dx: -50 * u, aplasta: 0.09 * u }; }
  if (t < tI) {
    const u = (t - tB) / (tI - tB), ciclo = (t - tB) * 30;
    return { inclinar: 13, dx: -50 + 400 * u * u, aplasta: -0.12, paso: Math.sin(ciclo), salto: Math.abs(Math.sin(ciclo)) * 20 };
  }
  const d = t - tI;
  return { inclinar: 13 * Math.exp(-d * 6), dx: 350 - 30 * (1 - Math.exp(-d * 8)), aplasta: 0.13 * Math.exp(-d * 9) * Math.cos(d * 22) };
};
// recibe el golpe: sale despedido, cae con gravedad y rebota en el suelo
const cae = (t0) => (t) => {
  if (t <= t0) return respira(1)(t);
  const s = t - t0, u = Math.min(1, s / 0.4), g = u * u, d = s - 0.4;
  const rebote = d > 0 ? Math.exp(-d * 8) * Math.sin(d * 28) * 6 : 0;
  return { inclinar: -(85 * g - rebote), dy: 60 * g - Math.max(0, rebote * 3), dx: 150 * (1 - Math.exp(-s * 6)),
    aplasta: 0.14 * Math.exp(-s * 12) + (d > 0 ? 0.16 * Math.exp(-d * 10) : 0) };
};

const sc = { id: 'sc', def: scorpion, x: 1450, y: G, z: 0, escala: 1.6, mira: 1, sombras: true,
  caras: [{ desde: 0, cara: 'enojo' }],
  poses: [{ desde: 0, pose: 'guardia' }, { desde: 29.3, pose: 'grita' }, { desde: 30.4, pose: 'guardia' }, { desde: 32.2, pose: 'tiende' }, { desde: 33.15, pose: 'guardia' }],
  anim: embiste(31.85, 32.15, IMPACTO) };
const sz = { id: 'sz', def: subzero, x: 1950, y: G, z: 0, escala: 1.6, mira: -1, sombras: true, fase: 1.3,
  caras: [{ desde: 0, cara: 'enojo' }, { desde: 32.2, cara: 'susto' }],
  poses: [{ desde: 0, pose: 'guardia' }, { desde: 30.5, pose: 'cruza' }, { desde: 32.2, pose: 'retrocede' }],
  anim: cae(IMPACTO) };

// ---------- cámara: un solo plano, curva suave por puntos clave (sin paradas) ----------
const s0 = 28.75;
const CLAVES = [   // [segundo, posición, a dónde mira]
  [0.0, [1330, 1232, -1300], [1450, 1250, 0]],   // cerca de la cara: "Así que juró venganza"
  [1.2, [1395, 1242, -1060], [1462, 1256, 0]],   // avanza despacio hacia él
  [2.0, [1930, 1180, -1760], [1620, 1290, 0]],   // se aleja girando…
  [2.9, [2640, 1110, -2060], [1720, 1320, 0]],   // …hasta los dos frente a frente (unos 25°)
  [3.5, [2230, 1290, -1560], [1660, 1335, 0]],   // sigue la embestida, baja a su altura
  [3.9, [2140, 1320, -1380], [1830, 1335, 0]],   // el golpe
  [4.4, [1990, 720, -1360], [1880, 1440, 0]],    // sube…
  [5.0, [1930, 360, -1230], [1920, 1500, 0]],    // …a picado sobre el vencedor: "Y lo mató"
];
// curva de Hermite con tangentes de Catmull-Rom: velocidad continua, frena suave al principio y al final
function curva(s, k) {
  const n = CLAVES.length;
  let i = 0; while (i < n - 2 && s > CLAVES[i + 1][0]) i++;
  const [ta, tb] = [CLAVES[i][0], CLAVES[i + 1][0]], u = clamp((s - ta) / (tb - ta), 0, 1), h = tb - ta;
  const tan = (j) => (j <= 0 || j >= n - 1) ? [0, 0, 0] : CLAVES[j + 1][k].map((v, q) => (v - CLAVES[j - 1][k][q]) / (CLAVES[j + 1][0] - CLAVES[j - 1][0]));
  const [p0, p1, m0, m1] = [CLAVES[i][k], CLAVES[i + 1][k], tan(i), tan(i + 1)];
  const u2 = u * u, u3 = u2 * u;
  return p0.map((_, q) => (2 * u3 - 3 * u2 + 1) * p0[q] + (u3 - 2 * u2 + u) * h * m0[q] + (-2 * u3 + 3 * u2) * p1[q] + (u3 - u2) * h * m1[q]);
}
const cabeza = (p, t) => { const a = p.anim(t); return [p.x + (a.dx ?? 0), G - 450 + (a.dy ?? 0), 0]; };
function camara(t) {
  const s = t - s0;
  const pos = curva(s, 1), mira = curva(s, 2);
  // temblor del golpe y una respiración mínima de cámara en mano
  const d = t - IMPACTO, k = d > 0 ? 38 * Math.exp(-d * 7) : 0;
  const tiembla = [k * Math.sin(t * 71) + 6 * Math.sin(t * 1.3), k * Math.cos(t * 59) + 5 * Math.sin(t * 1.7 + 1), 0];
  // enfoque: Scorpion; cuando entra el rival en el plano, Sub-Zero; en la embestida, otra vez Scorpion
  const w = clamp((s - 2.0) / 0.4, 0, 1) - clamp((s - 3.0) / 0.3, 0, 1);
  const a = cabeza(sc, t), b = cabeza(sz, t);
  return { pos: pos.map((v, q) => v + tiembla[q]), mira: mira.map((v, q) => v + tiembla[q] * 0.5),
    giro: Math.sin(t * 0.8) * 0.6 + suave(clamp((s - 1.4) / 1.4, 0, 1)) * 2.2 * (1 - suave(clamp((s - 3.2) / 0.6, 0, 1))),
    foco: a.map((v, q) => v + (b[q] - v) * suave(w)), apertura: 7 };
}

// ---------- decorado ----------
const az = azarFijo(301);
const PIEDRAS = Array.from({ length: 26 }, () => { const a = az() * Math.PI * 2, r = 300 + az() * 1300; return [C[0] + Math.cos(a) * r, C[2] + Math.sin(a) * r * 0.9, 14 + az() * 22]; });
const BRASAS = Array.from({ length: 70 }, () => [C[0] + (az() - 0.5) * 4200, (az() - 0.5) * 3600 - 300, az(), 0.1 + az() * 0.16, az() * 6]);
const CHISPAS_GOLPE = Array.from({ length: 46 }, () => { const a = az() * Math.PI * 2, e = (az() - 0.3) * 1.6; return [Math.cos(a) * Math.cos(e), -Math.abs(Math.sin(e)) - 0.2, Math.sin(a) * Math.cos(e) * 0.6, 900 + az() * 1400, az()]; });
const ANTORCHAS = [[1700 - 1500, -900], [1700 + 1500, -900], [1700 - 1950, 700], [1700 + 1950, 700], [1700 - 900, 1500], [1700 + 900, 1500], [1962, -1193]];
const circulo = (r, y = G, n = 56) => Array.from({ length: n }, (_, i) => [C[0] + Math.cos((i / n) * Math.PI * 2) * r, y, C[2] + Math.sin((i / n) * Math.PI * 2) * r]);

function piezas(L, t) {
  const P = [];
  // cielo con luna y nubes, muy lejos
  P.push({ tipo: 'carta', svg: capa('cielo'), region: [-300, -400, 4000, 2300], pos: [1700, 300, 9000], escala: 4.6 });
  // anillo de gradas con público (cartas que miran al centro), y niebla delante
  for (let k = -3; k <= 3; k++) {
    const phi = (k * 26 * Math.PI) / 180, R = 2700;
    const x0 = 200 + ((k + 3) * 470) % 2400;
    P.push({ tipo: 'carta', svg: capa('fondo'), region: [x0, 330, 1050, 960], pos: [C[0] + R * Math.sin(phi), G - (1290 - 810) * 1.45, C[2] + R * Math.cos(phi)], yaw: -k * 26, escala: 1.45, tiras: 3 });
  }
  P.push({ tipo: 'carta', svg: () => DEFS + niebla(1000, 500, { op: 0.6, t, vel: 30 }), region: [-400, 700, 4200, 600], pos: [1700, G - 250, 2300], escala: 1.3 });
  // suelo: losa general, anillos de la arena y piedras
  P.push({ tipo: 'poli', abajo: true, puntos: [[-3000, G, -5000], [6400, G, -5000], [6400, G, 5000], [-3000, G, 5000]], fill: '#4a4048', stroke: T, sw: 0 });
  P.push({ tipo: 'poli', abajo: true, puntos: circulo(1500), fill: '#6a6068', stroke: T, sw: 6 });
  P.push({ tipo: 'poli', abajo: true, puntos: circulo(1260), fill: '#7a7078', stroke: T, sw: 4 });
  P.push({ tipo: 'poli', abajo: true, puntos: circulo(620), stroke: '#a89080', sw: 6, dash: '26 14' });
  for (const [x, z, r] of PIEDRAS) P.push({ tipo: 'poli', abajo: true, puntos: circulo(r, G, 9).map(([px, py, pz]) => [px - C[0] + x, py, pz - C[2] + z]), fill: '#8a8088', stroke: T, sw: 3 });
  // antorchas de pie (las cercanas a la cámara hacen de primer plano) y su humo
  for (const [x, z] of ANTORCHAS) {
    const h = 300;
    P.push({ tipo: 'carta', svg: (l, tt) => antorcha(0, 0, tt + x * 0.001, h), region: [-90, -h - 220, 180, h + 230], pos: [x, G - (h + 210) / 2, z], escala: 1.4 });
    if (z > -1000) P.push({ tipo: 'carta', svg: (l, tt) => DEFS + humo(0, -100, tt + x, { op: 0.22, n: 5 }), region: [-300, -800, 600, 800], pos: [x, G - h * 1.4 - 560, z + 5], escala: 1.4 });
  }
  // rocas grandes en primer plano
  P.push({ tipo: 'carta', svg: () => `<path d="M-260 0 L-200 -230 L40 -280 L240 -120 L270 0 Z" fill="#2a2230" stroke="${T}" stroke-width="10" stroke-linejoin="round"/>`, region: [-280, -290, 560, 300], pos: [2650, G - 140, -1250], escala: 1 });
  P.push({ tipo: 'carta', svg: () => `<path d="M-200 0 L-150 -170 L60 -210 L210 0 Z" fill="#2e2432" stroke="${T}" stroke-width="10" stroke-linejoin="round"/>`, region: [-220, -220, 440, 230], pos: [1180, G - 100, -700], escala: 1 });
  // brasas que suben de las antorchas
  for (const [x, z, f, vel, w] of BRASAS) {
    const u = (t * vel + f) % 1;
    P.push({ tipo: 'punto', pos: [x + Math.sin(t * 2 + w) * 40, G - 100 - u * 1600, z], r: 7 * (1 - u * 0.5), fill: f > 0.6 ? '#ffe080' : '#ffa040', op: 0.85 * Math.sin(u * Math.PI) });
  }
  // chispas del golpe: salen del pecho del rival, caen con gravedad y se apagan
  const d = t - IMPACTO;
  if (d > 0 && d < 0.9) {
    const o = [1810, G - 330, 0];
    for (const [vx, vy, vz, v, f] of CHISPAS_GOLPE) {
      const dd = d * (0.7 + f * 0.5);
      P.push({ tipo: 'punto', pos: [o[0] + vx * v * dd, o[1] + vy * v * dd + 1800 * dd * dd, o[2] + vz * v * dd], r: 9 * (1 - d / 0.9), fill: f > 0.5 ? '#fff0a0' : '#ff9a30', op: 1 - d / 0.9 });
    }
  }
  return P;
}

// destello del golpe
const encima = (t, W, H) => {
  const d = t - IMPACTO;
  return d > 0 && d < 0.2 ? `<rect width="${W}" height="${H}" fill="#ffd8a0" opacity="${(0.55 * (1 - d / 0.2)).toFixed(2)}"/>` : '';
};

export default function config(formato) {
  const base = scorpionShort(formato);
  return {
    ...base,
    efectos: base.efectos.filter((e) => !(e.tipo === 'golpe' && e.t === 33.0) && e.tipo !== 'espadas')
      .concat([{ tipo: 'golpe', t: IMPACTO, vol: 0.8 }, { tipo: 'espadas', t: 32.15, dura: 0.6, vol: 0.4 }]),
    crear: (f) => crearEscena3d({ formato: f, dura: base.dura, palabras: base.palabras, luz: 'calido', camara, piezas, personajes: [sc, sz],
      brillos: ANTORCHAS.map(([x, z]) => [x, G - 520, z, 420]), encima }),
  };
}
