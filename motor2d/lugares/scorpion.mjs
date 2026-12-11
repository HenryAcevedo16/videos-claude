// LUGARES del Short de Scorpion (diseños propios, estilo del canal, sin nada oficial de Mortal Kombat).
//   duelo         → yermo de noche: llamas a la izquierda, hielo a la derecha (escenas 1, 12 y 13)
//   cartel        → cartel MORTAL KOMBAT en letras propias (sin logo oficial) sobre cielo de brasas
//   arcade        → sala de recreativas con una máquina genérica de diseño propio; op.desde = segundo en que sale GAME OVER
//   casa(op)      → casa japonesa con jardín al atardecer; op.ruinas = quemada y en silencio; op.fuego = en llamas con rayos verdes
//   escarcha      → bosque de bambú helado donde cae Hanzo
//   portal(op)    → inframundo con un portal de fuego; op.desde = segundo en que se abre
//   arena         → arena de torneo con antorchas, banderas lisas y público en sombra
//   sombras       → guarida de sombras verdes con círculo de runas
import { T, azarFijo, clamp } from '../util.mjs';
import { texturizar, manchas, trazos, vetas, hierba, piedras, niebla, rayos, resplandor, humo, pajaros, polvo } from '../textura.mjs';

const ANCHO = 3400, ALTO = 1920;
const ORO = '#e0b440';

// Paralaje: cielo 10 %, fondo 40 %, suelo y personajes 100 %, primer plano 150 % del movimiento de la cámara.
const lugar = (nombre, fondo, medio, frente, marcas, brillos = [], cieloLejano = null) => ({
  nombre, ancho: ANCHO, alto: ALTO, suelo: 1600,
  capas: [...(cieloLejano ? [{ nombre: 'cielo', p: 0.1, dibujar: cieloLejano }] : []), { nombre: 'fondo', p: 0.4, dibujar: fondo }, { nombre: 'medio', p: 1, dibujar: medio }, { nombre: 'personajes', p: 1 }, { nombre: 'frente', p: 1.5, dibujar: frente }],
  marcas: { todo: { x: 1700, y: 1000, capa: 'medio' }, ...marcas }, brillos,
});
const grad = (id, stops, x2 = 0, y2 = 1) => `<defs><linearGradient id="${id}" x1="0" y1="0" x2="${x2}" y2="${y2}">${stops.map(([o, c]) => `<stop offset="${o}" stop-color="${c}"/>`).join('')}</linearGradient></defs>`;
const cielo = (id, stops, h = 1500) => grad(id, stops) + `<rect x="-300" y="-400" width="${ANCHO + 600}" height="${h + 400}" fill="url(#${id})"/>`;
const estrellas = (n, sem, t, ymax, color = '#fff6d8') => {
  const az = azarFijo(sem); let s = '';
  for (let i = 0; i < n; i++) { const x = az() * ANCHO, y = az() * ymax, r = 1.5 + az() * 3, o = 0.45 + 0.4 * Math.sin(t * 2 + i * 1.7); s += `<circle cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" r="${r.toFixed(1)}" opacity="${o.toFixed(2)}"/>`; }
  return `<g fill="${color}">${s}</g>`;
};
const montes = (y, alto, color, sem, borde = 8) => {
  const az = azarFijo(sem); let d = `M-300 ${y + alto + 600} L-300 ${y}`;
  for (let x = -300; x < ANCHO + 400; x += 220) d += ` L${x + 110} ${(y - az() * alto).toFixed(0)} L${x + 220} ${(y - az() * alto * 0.3).toFixed(0)}`;
  return `<path d="${d} L${ANCHO + 400} ${y + alto + 600} Z" fill="${color}" stroke="${T}" stroke-width="${borde}" stroke-linejoin="round"/>`;
};
const llama = (x, y, h, t, k, c1 = '#ff6a1a', c2 = '#ffd23a') => {
  const f = 1 + 0.2 * Math.sin(t * 11 + k * 2.3) + 0.1 * Math.sin(t * 23 + k), w = h * 0.3, sw = 0.12 * Math.sin(t * 7 + k);
  return `<g transform="translate(${x} ${y}) scale(${(0.9 + 0.1 * f).toFixed(2)} ${f.toFixed(2)})">
    <path d="M0 0 Q${-w * 1.3} ${-h * 0.4} ${(-w * 0.3 + sw * h).toFixed(0)} ${-h} Q${w * 0.2} ${-h * 0.55} ${w} ${-h * 0.8} Q${w * 1.4} ${-h * 0.3} 0 0 Z" fill="${c1}" stroke="${T}" stroke-width="6" stroke-linejoin="round"/>
    <path d="M0 -4 Q${-w * 0.6} ${-h * 0.3} ${-w * 0.1} ${-h * 0.62} Q${w * 0.5} ${-h * 0.3} 0 -4 Z" fill="${c2}"/></g>`;
};
const hoguera = (x0, x1, y, t, hmin, hmax, sem, c1, c2) => {
  const az = azarFijo(sem); let s = '';
  for (let x = x0; x < x1; x += 70 + az() * 50) s += llama(x, y + az() * 40, hmin + az() * (hmax - hmin), t, x * 0.013, c1, c2);
  return s;
};
const cristalHielo = (x, y, h, r = 0, w = 0.3) => `<g transform="translate(${x} ${y}) rotate(${r})" stroke="${T}" stroke-width="7" stroke-linejoin="round">
  <path d="M${-h * w} 0 L${-h * w * 0.4} ${-h * 0.62} L0 ${-h} L${h * w * 0.5} ${-h * 0.55} L${h * w} 0 Z" fill="#bff0ff"/>
  <path d="M0 ${-h} L${h * w * 0.5} ${-h * 0.55} L${h * w} 0 L${h * 0.04} 0 Z" fill="#7fc8ea"/><path d="M${-h * w * 0.4} ${-h * 0.62} L0 ${-h} L${-h * w * 0.1} ${-h * 0.2}" fill="#fff" opacity=".6" stroke="none"/></g>`;
export const antorcha = (x, y, t, h = 260) => `<g stroke="${T}" stroke-width="8" stroke-linejoin="round"><rect x="${x - 10}" y="${y - h}" width="20" height="${h}" fill="#4a3022"/><rect x="${x - 24}" y="${y - h - 10}" width="48" height="24" rx="6" fill="#2a2024"/></g>${llama(x, y - h - 6, 120, t, x * 0.02)}`;
const cuervo = (x, y, t, k) => `<g transform="translate(${x} ${y})" stroke="${T}" stroke-width="4" stroke-linejoin="round"><path d="M-30 0 Q-10 -26 24 -8 L44 -14 L30 6 Q0 24 -30 0 Z" fill="#14101a"/><path d="M-6 -12 Q${(-4 + Math.sin(t * 2 + k) * 4).toFixed(0)} -40 14 -22 Z" fill="#14101a"/></g>`;

// ======================= DUELO (escenas 1, 12 y 13) =======================
function dueloFondo(luz, t) {
  return cielo('cDuelo', [[0, '#080714'], [0.5, '#1c1430'], [0.85, '#4a2030'], [1, '#6a3030']], 1450) + estrellas(70, 61, t, 600, '#e8e0f0')
    + `<circle cx="2900" cy="330" r="130" fill="#d8ecf8" stroke="${T}" stroke-width="8"/><circle cx="2900" cy="330" r="240" fill="#9fe6ff" opacity=".12"/>`
    + `<ellipse cx="1000" cy="1100" rx="900" ry="520" fill="#ff6a1a" opacity=".16"/><ellipse cx="2400" cy="1100" rx="800" ry="520" fill="#9fe6ff" opacity=".13"/>`
    + montes(1180, 280, '#1a1428', 62, 12) + montes(1290, 160, '#120e1e', 63, 12) + niebla(1300, 280, { op: 0.4, t, vel: 12 }) + pajaros(300, 600, t, { n: 4, vel: 40 });
}
function dueloMedio(luz, t) {
  let s = `<rect x="-300" y="1380" width="${ANCHO + 600}" height="800" fill="#2a2228" stroke="${T}" stroke-width="8"/>
    <path d="M200 1960 Q900 1560 1700 1500 Q2500 1560 3200 1960 Z" fill="#3a2e34" opacity=".7"/>`;
  s += `<ellipse cx="1220" cy="1560" rx="620" ry="90" fill="#ff6a1a" opacity=".28"/><ellipse cx="2150" cy="1560" rx="560" ry="90" fill="#cfefff" opacity=".4"/>`;
  s += hoguera(620, 1900, 1530, t, 150, 330, 64, '#ff6a1a', '#ffd23a');
  [[1900, 1560, 120], [2060, 1580, 190], [2250, 1560, 230], [2430, 1580, 170], [2610, 1560, 120], [2150, 1500, 300]].forEach(([x, y, h], i) => { s += cristalHielo(x, y, h, (i - 2) * 6); });
  s += resplandor(1220, 1450, 700, { color: '#ff7a2a', op: 0.4, t }) + resplandor(2150, 1450, 640, { color: '#9fe6ff', op: 0.38, t });
  return s;
}
export const duelo = texturizar(lugar('duelo', dueloFondo, dueloMedio,
  (luz, t) => hoguera(-200, 500, 2000, t, 120, 240, 65, '#ff6a1a', '#ffd23a') + `<g>${cristalHielo(3150, 1990, 260, 8)}${cristalHielo(2980, 2000, 160, -10)}</g>`,
  { ninja: { x: 1260, y: 1450, capa: 'medio' }, hielo: { x: 2150, y: 1450, capa: 'medio' }, llamas: { x: 1200, y: 1450, capa: 'medio' }, centro: { x: 1700, y: 1450, capa: 'medio' }, cielo: { x: 1700, y: 500, capa: 'fondo' } },
  [{ x: 1220, y: 1450, r: 700, capa: 'medio' }]), {
  fondo: () => manchas({ x: -300, y: -300, w: ANCHO + 600, h: 1400 }, { n: 36, op: 0.3, tam: 320, semilla: 66, claras: 0.2 }) + trazos({ x: -300, y: 0, w: ANCHO + 600, h: 1000 }, { n: 140, op: 0.12, largo: 160, ang: -8, ancho: 9, semilla: 67, color: '#0c0818', varia: 6 }),
  medio: (luz, t) => manchas({ x: -300, y: 1380, w: ANCHO + 600, h: 700 }, { n: 40, op: 0.34, tam: 220, semilla: 68 }) + trazos({ x: -300, y: 1400, w: ANCHO + 600, h: 560 }, { n: 200, op: 0.26, largo: 50, ang: -10, ancho: 6, semilla: 69, color: '#14101a' })
    + piedras({ x: -300, y: 1450, w: ANCHO + 600, h: 480 }, { n: 22, semilla: 70, color: '#6a6068' }) + polvo({ x: 600, y: 900, w: 1000, h: 600 }, t, { n: 24, op: 0.8 }),
});

// ======================= CARTEL MORTAL KOMBAT (escena 2) =======================
function cartelFondo(luz, t) {
  let s = cielo('cCartel', [[0, '#12060a'], [0.55, '#3a0c14'], [1, '#7a2418']], 1500);
  s += `<circle cx="1700" cy="900" r="620" fill="#ff5a1a" opacity=".22"/><circle cx="1700" cy="900" r="470" fill="none" stroke="#2a0a0c" stroke-width="30" opacity=".6"/>`;
  s += montes(1250, 300, '#1c0a10', 71, 12) + niebla(1300, 280, { op: 0.35, t, vel: 10 });
  return s;
}
function cartelMedio(luz, t) {
  let s = `<rect x="-300" y="1500" width="${ANCHO + 600}" height="700" fill="#1a0c10" stroke="${T}" stroke-width="8"/>`;
  s += `<defs><linearGradient id="fuegoT" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffe27a"/><stop offset=".45" stop-color="#ff7a1a"/><stop offset="1" stop-color="#a81c14"/></linearGradient></defs>
    <g font-family="Georgia, 'Times New Roman', serif" font-weight="900" text-anchor="middle" stroke="${T}" stroke-linejoin="round">
    <text x="1700" y="790" font-size="178" fill="url(#fuegoT)" stroke-width="22" paint-order="stroke">MORTAL</text>
    <text x="1700" y="1000" font-size="178" fill="url(#fuegoT)" stroke-width="22" paint-order="stroke">KOMBAT</text></g>`;
  // grietas sobre las letras y filo de espadas cruzadas debajo
  s += `<g fill="none" stroke="${T}" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"><path d="M1420 680 l30 56 l-20 34 l34 54"/><path d="M1900 650 l-26 64 l28 30 l-18 56"/><path d="M1560 900 l26 50 l-26 40 l30 40"/><path d="M1960 880 l-22 56 l26 30 l-16 44"/></g>`;
  s += `<g transform="translate(1700 1180)" stroke="${T}" stroke-width="8" stroke-linejoin="round" stroke-linecap="round"><path d="M-300 -60 L300 60" stroke-width="30"/><path d="M300 -60 L-300 60" stroke-width="30"/><path d="M-300 -60 L300 60" stroke="#cfd4da" stroke-width="14"/><path d="M300 -60 L-300 60" stroke="#cfd4da" stroke-width="14"/><circle r="40" fill="#a81c14"/></g>`;
  s += hoguera(200, 3200, 1680, t, 80, 200, 72, '#ff6a1a', '#ffd23a');
  // brasas que suben
  const az = azarFijo(73); let b = '';
  for (let i = 0; i < 46; i++) { const u = (t * 0.18 + az()) % 1, x = az() * ANCHO + Math.sin(u * 6 + i) * 40, y = 1700 - u * 1500; b += `<circle cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" r="${(3 + az() * 5).toFixed(1)}" fill="#ffb23a" opacity="${(0.9 * Math.sin(u * Math.PI)).toFixed(2)}"/>`; }
  return s + b + resplandor(1700, 900, 900, { color: '#ff6a1a', op: 0.22, t });
}
export const cartel = texturizar(lugar('cartel', cartelFondo, cartelMedio, () => niebla(1950, 260, { op: 0.4 }),
  { cartel: { x: 1700, y: 910, capa: 'medio' }, espadas: { x: 1700, y: 1260, capa: 'medio' } }), {
  fondo: () => manchas({ x: -300, y: -300, w: ANCHO + 600, h: 1400 }, { n: 34, op: 0.3, tam: 300, semilla: 74, claras: 0.15 }),
  medio: (luz, t) => manchas({ x: -300, y: 1500, w: ANCHO + 600, h: 600 }, { n: 28, op: 0.3, tam: 220, semilla: 75 }) + niebla(1520, 200, { op: 0.4, t, vel: 10 }),
});

// ======================= SALA DE RECREATIVAS (escenas 2b y 5) =======================
function arcadeFondo(luz, t) {
  let s = cielo('cArc', [[0, '#0e0a24'], [1, '#2a1650']], 1500);
  const az = azarFijo(81);
  for (let i = 0; i < 9; i++) { // máquinas lejanas con pantallas encendidas
    const x = 150 + i * 400, h = 520 + az() * 120;
    s += `<g stroke="${T}" stroke-width="7"><rect x="${x}" y="${1450 - h}" width="250" height="${h}" fill="#241a44"/><rect x="${x + 30}" y="${1450 - h + 60}" width="190" height="150" fill="${['#2fd6ea', '#7b4dff', '#ff4aa0'][i % 3]}" opacity="${(0.65 + 0.25 * Math.sin(t * 3 + i)).toFixed(2)}"/></g>`;
  }
  return s + `<g stroke="${T}" stroke-width="7"><path d="M200 300 L1400 300 M2000 250 L3200 250" stroke="#2fd6ea" stroke-width="16" opacity=".8"/><path d="M300 380 L1300 380 M2100 330 L3100 330" stroke="#ff4aa0" stroke-width="16" opacity=".8"/></g>`;
}
function arcadeMedio(luz, t, desde) {
  let s = `<rect x="-300" y="1440" width="${ANCHO + 600}" height="700" fill="#1c1236" stroke="${T}" stroke-width="8"/>`;
  for (let i = -2; i < 24; i++) for (let j = 0; j < 4; j++) if ((i + j) % 2 === 0) s += `<rect x="${i * 160}" y="${1470 + j * 120}" width="160" height="120" fill="#2c1c52" opacity=".7"/>`;
  const mx = 1900;
  const gameOver = t >= desde;
  const pant = gameOver
    ? `<rect x="${mx - 230}" y="790" width="460" height="400" fill="#0b0b18"/><text x="${mx}" y="960" text-anchor="middle" font-family="'Arial Black', Arial" font-weight="900" font-size="92" fill="#ff3b30">GAME</text><text x="${mx}" y="1070" text-anchor="middle" font-family="'Arial Black', Arial" font-weight="900" font-size="92" fill="#ff3b30">OVER</text>`
    : `<rect x="${mx - 230}" y="790" width="460" height="400" fill="#0b1630"/><rect x="${mx - 230}" y="1110" width="460" height="80" fill="#3a8a3a"/>
       <rect x="${mx - 140}" y="980" width="60" height="130" fill="#f2c14e"/><rect x="${mx - 140}" y="950" width="60" height="30" fill="#14101a"/><rect x="${mx + 80}" y="980" width="60" height="130" fill="#2a62b4"/><rect x="${mx + 80}" y="950" width="60" height="30" fill="#9fe6ff"/>
       <rect x="${mx - 210}" y="810" width="190" height="24" fill="#4cd964"/><rect x="${mx + 20}" y="810" width="190" height="24" fill="#4cd964"/>`;
  s += `<g stroke="${T}" stroke-width="9" stroke-linejoin="round">
    <rect x="${mx - 330}" y="560" width="660" height="940" rx="30" fill="#4a2a8a"/><rect x="${mx - 380}" y="520" width="760" height="150" rx="30" fill="#2fd6ea"/>
    <path d="M${mx - 300} 700 L${mx + 300} 700 L${mx + 300} 1230 L${mx - 300} 1230 Z" fill="#1c1236"/>
    <path d="M${mx - 360} 1290 L${mx + 360} 1290 L${mx + 400} 1380 L${mx - 400} 1380 Z" fill="#6a3ac0"/></g>
    <text x="${mx}" y="630" text-anchor="middle" font-family="'Arial Black', Arial" font-weight="900" font-size="86" fill="#14101a" stroke="none">ARCADE</text>${pant}
    <g stroke="${T}" stroke-width="7"><line x1="${mx - 160}" y1="1330" x2="${mx - 160}" y2="1280" stroke-width="16"/><circle cx="${mx - 160}" cy="1270" r="30" fill="#e0453a"/>
    ${[0, 1, 2].map((i) => `<circle cx="${mx + 20 + i * 80}" cy="${1320 - (i % 2) * 24}" r="26" fill="${['#f2c14e', '#4cd964', '#ff4aa0'][i]}"/>`).join('')}</g>`;
  return s + resplandor(mx, 990, 700, { color: gameOver ? '#ff3b30' : '#9ff3fb', op: 0.35, t }) + resplandor(1100, 900, 500, { color: '#7b4dff', op: 0.25, t });
}
export function arcade(op = {}) {
  const d = op.desde ?? 1e9;
  return texturizar(lugar('arcade', arcadeFondo, (luz, t) => arcadeMedio(luz, t, d), () => `<g stroke="${T}" stroke-width="10"><path d="M-100 1960 L100 1700 L380 1960 Z" fill="#2a1650"/><path d="M3000 1960 L3250 1720 L3520 1960 Z" fill="#2a1650"/></g>`,
    { maquina: { x: 1900, y: 1000, capa: 'medio' }, pantalla: { x: 1900, y: 990, capa: 'medio' }, joystick: { x: 1740, y: 1300, capa: 'medio' } },
    [{ x: 1900, y: 990, r: 700, capa: 'medio' }]), {
    fondo: () => manchas({ x: -300, y: -300, w: ANCHO + 600, h: 1700 }, { n: 30, op: 0.3, tam: 300, semilla: 82, claras: 0.2 }),
    medio: (luz, t) => manchas({ x: -300, y: 1440, w: ANCHO + 600, h: 600 }, { n: 28, op: 0.3, tam: 220, semilla: 83 }) + polvo({ x: 1200, y: 800, w: 1400, h: 700 }, t, { n: 24 }),
  });
}

// ======================= CASA JAPONESA (escenas 3, 7 y el flashback de 10) =======================
function casaFondo(op) {
  return (luz, t) => {
    const cs = op.ruinas ? [[0, '#2a2a30'], [0.6, '#4a4a52'], [1, '#6a6a70']] : op.fuego ? [[0, '#14060a'], [0.5, '#4a1020'], [1, '#9a3a20']] : [[0, '#2a2048'], [0.45, '#8a4a68'], [0.8, '#e08a5a'], [1, '#f2c07a']];
    let s = cielo('cCasa' + (op.ruinas ? 'R' : op.fuego ? 'F' : ''), cs, 1450);
    if (!op.ruinas && !op.fuego) s += estrellas(20, 85, t, 300, '#fff6d8') + `<circle cx="640" cy="760" r="150" fill="#fff0c0" opacity=".5"/>`;
    s += montes(1060, 340, op.ruinas ? '#4a4a52' : op.fuego ? '#2a0c14' : '#5a3a62', 86, 12) + montes(1200, 200, op.ruinas ? '#3a3a42' : op.fuego ? '#1c0a10' : '#3a2650', 87, 12) + niebla(1250, 300, { op: op.ruinas ? 0.7 : 0.4, t, vel: 9 });
    if (op.ruinas) s += nubesCeniza(t);
    return s;
  };
}
const nubesCeniza = (t) => `<g fill="#5a5a60" opacity=".55">${[0, 1, 2, 3, 4].map((i) => `<ellipse cx="${((i * 900 + t * 14) % 4200) - 400}" cy="${260 + (i % 3) * 180}" rx="560" ry="110"/>`).join('')}</g>`;
function tejado(x, y, w, h, rota, color) {
  // dos aguas con aleros curvos, con hileras de tejas
  const pts = rota
    ? `M${x - w / 2 - 30} ${y} Q${x - w * 0.3} ${y - h * 0.5} ${x - w * 0.12} ${y - h * 0.62} L${x - w * 0.02} ${y - h * 0.4} L${x + w * 0.1} ${y - h * 0.5} L${x + w * 0.18} ${y - h * 0.2} L${x + w * 0.3} ${y - h * 0.36} Q${x + w * 0.42} ${y - h * 0.1} ${x + w / 2 + 30} ${y} Z`
    : `M${x - w / 2 - 50} ${y} Q${x - w * 0.28} ${y - h * 0.15} ${x - w * 0.1} ${y - h} L${x + w * 0.1} ${y - h} Q${x + w * 0.28} ${y - h * 0.15} ${x + w / 2 + 50} ${y} Q${x} ${y + 30} ${x - w / 2 - 50} ${y} Z`;
  let lineas = '';
  for (let i = 1; i < 7; i++) lineas += `<path d="M${x - w / 2 - 40 + i * 28} ${y - 4} L${x - w * 0.1 + i * 6} ${y - h + 10}" stroke="#000" stroke-opacity=".28" stroke-width="5" fill="none"/>`;
  return `<path d="${pts}" fill="${color}" stroke="${T}" stroke-width="9" stroke-linejoin="round"/>${rota ? '' : lineas}`;
}
function casaMedio(op) {
  return (luz, t) => {
    const ru = !!op.ruinas, fu = !!op.fuego;
    const pared = ru ? '#3a3632' : '#e8d8b0', madera = ru ? '#1c1816' : '#6a4228', teja = ru ? '#2a2a30' : '#3a4660';
    let s = `<rect x="-300" y="1400" width="${ANCHO + 600}" height="800" fill="${ru ? '#5a5650' : fu ? '#3a1c1c' : '#7a6a48'}" stroke="${T}" stroke-width="8"/>
      <path d="M1300 1480 L2100 1480 L2400 2000 L1000 2000 Z" fill="${ru ? '#6a6660' : '#a89870'}" opacity=".7"/>`;
    // casa
    s += `<g stroke="${T}" stroke-width="8" stroke-linejoin="round">
      <rect x="1220" y="1020" width="960" height="470" fill="${pared}"/>
      <rect x="1180" y="1470" width="1040" height="50" fill="${madera}"/></g>`;
    // puertas shoji (con luz) o restos
    for (let i = 0; i < 4; i++) {
      const x = 1270 + i * 220;
      if (ru && i % 2) { s += `<path d="M${x} 1470 L${x + 30} 1180 L${x + 90} 1260 L${x + 130} 1140 L${x + 190} 1470 Z" fill="#14100e" stroke="${T}" stroke-width="6" stroke-linejoin="round"/>`; continue; }
      s += `<g stroke="${T}" stroke-width="6"><rect x="${x}" y="1100" width="200" height="370" fill="${ru ? '#2a2420' : fu ? '#ff9a4a' : '#ffe2a0'}"/><path d="M${x + 100} 1100 V1470 M${x} 1224 H${x + 200} M${x} 1346 H${x + 200}" stroke="${madera}" stroke-width="7" fill="none"/></g>`;
    }
    s += `<g stroke="${T}" stroke-width="8">${[1220, 1450, 1690, 1930, 2180].map((x) => `<rect x="${x - 16}" y="1000" width="32" height="500" fill="${madera}"/>`).join('')}</g>`;
    s += tejado(1700, 1040, 1160, 330, ru, teja);
    s += tejado(1700, 790, 680, 260, ru, teja);
    // linterna de piedra
    s += `<g stroke="${T}" stroke-width="7" stroke-linejoin="round"><rect x="760" y="1520" width="60" height="150" fill="#8a8a8a"/><rect x="730" y="1400" width="120" height="130" fill="#9a9a9a"/><rect x="760" y="1420" width="60" height="90" fill="${ru ? '#2a2a2a' : '#ffd27a'}"/><path d="M700 1400 L790 1330 L880 1400 Z" fill="#7a7a7a"/></g>`;
    // cerezo (muerto en las ruinas)
    s += `<g stroke="${T}" stroke-width="10" stroke-linejoin="round" stroke-linecap="round"><path d="M2700 1560 Q2680 1300 2760 1140 M2740 1260 Q2860 1180 2960 1120 M2720 1340 Q2620 1250 2560 1160" fill="none" stroke-width="30"/><path d="M2700 1560 Q2680 1300 2760 1140 M2740 1260 Q2860 1180 2960 1120 M2720 1340 Q2620 1250 2560 1160" fill="none" stroke="#3a2418" stroke-width="16"/></g>`;
    if (!ru) { const az = azarFijo(88); for (let i = 0; i < 22; i++) s += `<circle cx="${(2760 + (az() - 0.4) * 520).toFixed(0)}" cy="${(1100 + az() * 220).toFixed(0)}" r="${(40 + az() * 36).toFixed(0)}" fill="${['#f4a3b8', '#f8c8d4', '#e88aa8'][i % 3]}" stroke="${T}" stroke-width="4" opacity=".95"/>`; }
    // valla
    s += `<g stroke="${T}" stroke-width="6" fill="${madera}">${Array.from({ length: 14 }, (_, i) => (ru && i % 3 === 1 ? '' : `<rect x="${200 + i * 60}" y="${1500 - (ru && i % 4 === 2 ? 40 : 80)}" width="30" height="${ru && i % 4 === 2 ? 80 : 130}"/>`)).join('')}</g>`;
    if (!ru && !fu) s += resplandor(1700, 1280, 700, { color: '#ffb050', op: 0.28, t }) + resplandor(790, 1460, 220, { color: '#ffb050', op: 0.4, t });
    if (ru) s += humo(1500, 1100, t, { n: 4, alto: 520, color: '#9a9aa0', op: 0.22, tam: 44 }) + humo(2000, 1060, t + 1.3, { n: 4, alto: 520, color: '#9a9aa0', op: 0.2, tam: 44 })
      + cuervo(1250 + ((t * 20) % 40), 960, t, 1) + cuervo(2150, 700, t, 2) + cuervo(1700, 760, t, 3);
    if (fu) {
      s += hoguera(1230, 2170, 1470, t, 220, 480, 89, '#ff5a1a', '#ffd23a') + hoguera(1350, 2050, 1020, t, 140, 320, 90, '#ff4a1a', '#ffb23a');
      s += resplandor(1700, 1100, 1100, { color: '#ff6a1a', op: 0.5, t }) + humo(1700, 900, t, { n: 7, alto: 800, color: '#2a1a1a', op: 0.5, tam: 90 });
      // rayos verdes que caen sobre la casa
      const k = Math.floor(t * 6);
      for (let i = 0; i < 3; i++) { const x = 2500 - i * 130, on = ((k + i) % 3) !== 0 ? 1 : 0.3; s += `<path d="M${x} 0 L${x - 90} 380 L${x - 20} 400 L${x - 180} 820 L${x - 90} 840 L${x - 330} 1200" fill="none" stroke="#4cff9a" stroke-width="18" stroke-linejoin="round" opacity="${on}"/><path d="M${x} 0 L${x - 90} 380 L${x - 20} 400 L${x - 180} 820 L${x - 90} 840 L${x - 330} 1200" fill="none" stroke="#e8fff2" stroke-width="6" stroke-linejoin="round" opacity="${on}"/>`; }
      s += resplandor(1900, 1100, 800, { color: '#4cff9a', op: 0.22, t });
      // consecuencia (sin mostrar el acto): siluetas caídas en el suelo, a oscuras
      s += `<g fill="#0a0810" stroke="${T}" stroke-width="5">${[600, 900, 1050, 2350, 2600, 2850].map((x, i) => `<ellipse cx="${x}" cy="${1640 + (i % 2) * 50}" rx="70" ry="20"/><circle cx="${x + 56}" cy="${1632 + (i % 2) * 50}" r="20"/>`).join('')}</g>`;
    }
    return s;
  };
}
export function casa(op = {}) {
  const ru = !!op.ruinas;
  return texturizar(lugar('casa', casaFondo(op), casaMedio(op), () => hierba(-300, 900, 1995, { semilla: 91, alto: 150, paso: 60, color: ru ? '#3a3a30' : '#34452a', claro: ru ? '#52523e' : '#4e6234' }) + hierba(2500, ANCHO + 300, 1995, { semilla: 92, alto: 140, paso: 60, color: ru ? '#3a3a30' : '#34452a', claro: ru ? '#52523e' : '#4e6234' }),
    { casa: { x: 1700, y: 1100, capa: 'medio' }, techo: { x: 1700, y: 800, capa: 'medio' }, puerta: { x: 1700, y: 1330, capa: 'medio' }, jardin: { x: 1700, y: 1700, capa: 'medio' }, arbol: { x: 2750, y: 1250, capa: 'medio' }, suelo: { x: 1700, y: 1750, capa: 'medio' } },
    ru ? [] : [{ x: 1700, y: 1280, r: 700, capa: 'medio' }]), {
    fondo: () => manchas({ x: -300, y: -300, w: ANCHO + 600, h: 1400 }, { n: 34, op: 0.3, tam: 320, semilla: 93, claras: ru ? 0.1 : 0.35 }),
    medio: (luz, t) => manchas({ x: -300, y: 1400, w: ANCHO + 600, h: 700 }, { n: 40, op: 0.34, tam: 220, semilla: 94 }) + trazos({ x: -300, y: 1420, w: ANCHO + 600, h: 580 }, { n: 200, op: 0.26, largo: 40, ang: -80, ancho: 6, semilla: 95, color: '#2a1e1a' })
      + hierba(-300, ANCHO + 300, 1430, { semilla: 96, alto: 36, color: ru ? '#3a3a30' : '#3a4a2a', claro: ru ? '#4a4a3a' : '#56683a' }) + piedras({ x: -300, y: 1480, w: ANCHO + 600, h: 460 }, { n: 24, semilla: 97, color: '#7a756e' })
      + vetas({ x: 1180, y: 1480, w: 1040, h: 40 }, { n: 4, op: 0.4, semilla: 98 }) + (ru ? niebla(1560, 220, { op: 0.5, t, vel: 8 }) : ''),
  });
}

// ======================= BOSQUE DE BAMBÚ HELADO (escena 4) =======================
function escarchaFondo(luz, t) {
  return cielo('cEsc', [[0, '#050a1c'], [0.6, '#12284c'], [1, '#2a4a7a']], 1450) + estrellas(90, 101, t, 700, '#e0f0ff')
    + `<circle cx="2600" cy="420" r="160" fill="#eaf4ff" stroke="${T}" stroke-width="8"/><circle cx="2600" cy="420" r="300" fill="#bfe8ff" opacity=".14"/>`
    + montes(1180, 280, '#122440', 102, 12) + niebla(1250, 300, { op: 0.5, t, vel: 12 });
}
function escarchaMedio(luz, t) {
  let s = `<rect x="-300" y="1400" width="${ANCHO + 600}" height="800" fill="#b8d0e0" stroke="${T}" stroke-width="8"/><path d="M600 1960 Q1700 1480 2800 1960 Z" fill="#e8f4fa" opacity=".8"/>`;
  const az = azarFijo(103);
  for (let i = 0; i < 22; i++) { // bambú escarchado
    const x = 100 + i * 155 + az() * 40, h = 900 + az() * 500;
    s += `<g stroke="${T}" stroke-width="7"><rect x="${x}" y="${1450 - h}" width="42" height="${h}" fill="#5a8a8a"/>${[0.2, 0.45, 0.7].map((k) => `<rect x="${x - 6}" y="${1450 - h * k}" width="54" height="16" fill="#9fe6ff"/>`).join('')}</g>`;
  }
  s += cristalHielo(1000, 1620, 260, -12) + cristalHielo(1160, 1650, 160, 8) + cristalHielo(2400, 1630, 330, 10) + cristalHielo(2250, 1660, 190, -8) + cristalHielo(1700, 1560, 420, 0, 0.26);
  s += resplandor(1700, 1300, 900, { color: '#9fe6ff', op: 0.3, t });
  return s;
}
export const escarcha = texturizar(lugar('escarcha', escarchaFondo, escarchaMedio,
  (luz, t) => cristalHielo(160, 2000, 520, 8) + cristalHielo(3250, 2000, 560, -8) + cristalHielo(380, 2000, 320, -6) + niebla(1900, 260, { op: 0.4, t, vel: 14 }),
  { suelo: { x: 1700, y: 1720, capa: 'medio' }, luna: { x: 2600, y: 420, capa: 'fondo' }, hielo: { x: 1700, y: 1450, capa: 'medio' } },
  [{ x: 1700, y: 1300, r: 800, capa: 'medio' }]), {
  fondo: () => manchas({ x: -300, y: -300, w: ANCHO + 600, h: 1300 }, { n: 30, op: 0.28, tam: 300, semilla: 104, claras: 0.3 }),
  medio: (luz, t) => manchas({ x: -300, y: 1400, w: ANCHO + 600, h: 700 }, { n: 34, op: 0.26, tam: 220, semilla: 105, claras: 0.5 }) + trazos({ x: -300, y: 1420, w: ANCHO + 600, h: 560 }, { n: 160, op: 0.22, largo: 90, ang: -4, ancho: 6, semilla: 106, color: '#5a7a96' }) + polvo({ x: 800, y: 900, w: 1800, h: 700 }, t, { n: 40, op: 0.7 }),
});

// ======================= INFRAMUNDO Y PORTAL DE FUEGO (escena 6) =======================
function portalFondo(luz, t) {
  return cielo('cPor', [[0, '#14040a'], [0.5, '#4a0c14'], [1, '#a82a14']], 1450)
    + `<g fill="#2a0810" opacity=".6">${[0, 1, 2, 3, 4].map((i) => `<ellipse cx="${((i * 900 + t * 18) % 4200) - 400}" cy="${240 + (i % 3) * 200}" rx="560" ry="110"/>`).join('')}</g>`
    + montes(1100, 420, '#2a0a10', 111, 12) + montes(1240, 220, '#1a060c', 112, 12) + niebla(1300, 260, { op: 0.4, t, vel: 10 });
}
function portalMedio(desde) {
  return (luz, t) => {
    const u = clamp((t - desde) / 0.8, 0, 1);
    let s = `<rect x="-300" y="1420" width="${ANCHO + 600}" height="800" fill="#2a1216" stroke="${T}" stroke-width="8"/>
      <path d="M-300 1700 L400 1640 L900 1720 M2500 1660 L3000 1720 L3500 1640" stroke="#ff5a1a" stroke-width="16" fill="none" opacity=".8" stroke-linejoin="round"/>`;
    // calaveras y huesos (sin sangre)
    s += `<g stroke="${T}" stroke-width="6" fill="#e8dcc0">${[420, 760, 2620, 2980].map((x, i) => `<ellipse cx="${x}" cy="${1590 + (i % 2) * 40}" rx="46" ry="40"/><rect x="${x - 26}" y="${1620 + (i % 2) * 40}" width="52" height="30" rx="8"/><circle cx="${x - 16}" cy="${1585 + (i % 2) * 40}" r="11" fill="#14101a"/><circle cx="${x + 16}" cy="${1585 + (i % 2) * 40}" r="11" fill="#14101a"/>`).join('')}</g>`;
    // portal: anillos de fuego que giran
    const cx = 1700, cy = 1160, R = 420 * u;
    if (u > 0) {
      s += `<ellipse cx="${cx}" cy="${cy}" rx="${R}" ry="${R * 1.2}" fill="#14040a" stroke="${T}" stroke-width="12"/>`;
      for (let k = 0; k < 3; k++) s += `<ellipse cx="${cx}" cy="${cy}" rx="${R * (0.92 - k * 0.2)}" ry="${R * 1.2 * (0.92 - k * 0.2)}" fill="none" stroke="${['#ff4a1a', '#ff9a2a', '#ffe27a'][k]}" stroke-width="${26 - k * 6}" stroke-dasharray="${70 + k * 30} ${40}" stroke-dashoffset="${(t * (120 + k * 80) * (k % 2 ? -1 : 1)).toFixed(0)}" stroke-linecap="round" opacity=".95"/>`;
      for (let i = 0; i < 16; i++) { const a = (i / 16) * Math.PI * 2 + t * 0.6; s += llama(cx + Math.cos(a) * R * 1.02, cy + Math.sin(a) * R * 1.22 + 40, 150 * u, t, i, '#ff5a1a', '#ffd23a'); }
      s += resplandor(cx, cy, 900 * u, { color: '#ff6a1a', op: 0.55, t });
    }
    s += hoguera(-100, 700, 1700, t, 80, 160, 113, '#ff4a1a', '#ffb23a') + hoguera(2700, 3500, 1700, t, 80, 160, 114, '#ff4a1a', '#ffb23a');
    return s;
  };
}
export function portal(op = {}) {
  const d = op.desde ?? 0;
  return texturizar(lugar('portal', portalFondo, portalMedio(d), (luz, t) => `<g stroke="${T}" stroke-width="10" stroke-linejoin="round"><path d="M-100 1960 L-40 1660 L160 1600 L300 1780 L340 1960 Z" fill="#1a0a10"/><path d="M3150 1960 L3200 1700 L3380 1660 L3520 1960 Z" fill="#1a0a10"/></g>` + niebla(1900, 240, { op: 0.35, t, vel: 12 }),
    { portal: { x: 1700, y: 1160, capa: 'medio' }, suelo: { x: 1700, y: 1700, capa: 'medio' } }, [{ x: 1700, y: 1160, r: 900, capa: 'medio' }]), {
    fondo: () => manchas({ x: -300, y: -300, w: ANCHO + 600, h: 1400 }, { n: 34, op: 0.3, tam: 320, semilla: 115, claras: 0.15 }),
    medio: (luz, t) => manchas({ x: -300, y: 1420, w: ANCHO + 600, h: 700 }, { n: 36, op: 0.34, tam: 220, semilla: 116 }) + piedras({ x: -300, y: 1470, w: ANCHO + 600, h: 460 }, { n: 20, semilla: 117, color: '#5a4046' }) + polvo({ x: 800, y: 700, w: 1800, h: 800 }, t, { n: 40, op: 0.9 }),
  });
}

// ======================= ARENA DE TORNEO (escena 8 y 9) =======================
export function arenaCielo(luz, t) {
  let s = cielo('cAre', [[0, '#080714'], [0.6, '#241830'], [1, '#4a2a38']], 1900) + estrellas(50, 121, t, 700, '#e8e0f0');
  s += `<circle cx="2350" cy="380" r="150" fill="#e8d8c8" stroke="${T}" stroke-width="8"/><circle cx="2300" cy="350" r="34" fill="#cbb8a8"/><circle cx="2410" cy="440" r="22" fill="#cbb8a8"/>`;
  // nubes que cruzan despacio
  for (let i = 0; i < 4; i++) { const x = ((i * 1100 + t * 25) % (ANCHO + 1200)) - 600; s += `<ellipse cx="${x.toFixed(0)}" cy="${300 + i * 90}" rx="${360 + i * 40}" ry="60" fill="#3a2a44" opacity=".55"/>`; }
  return s;
}
// chispas de las antorchas que suben y se apagan
export function chispas(n, sem, t, x0, w, yBase, alto, r) {
  const az = azarFijo(sem); let s = '';
  for (let i = 0; i < n; i++) {
    const x = x0 + az() * w, vel = 0.12 + az() * 0.18, u = (t * vel + az()) % 1, onda = Math.sin(t * 2 + i) * 30;
    s += `<circle cx="${(x + onda).toFixed(0)}" cy="${(yBase - u * alto).toFixed(0)}" r="${(r * (1 - u * 0.6)).toFixed(1)}" fill="${i % 3 ? '#ffb040' : '#ffe080'}" opacity="${(0.9 * Math.sin(u * Math.PI)).toFixed(2)}"/>`;
  }
  return s;
}
export function arenaFondo(luz, t) {
  let s = '';
  const az = azarFijo(122); // gradas con público en sombra
  for (let f = 0; f < 3; f++) {
    s += `<rect x="-300" y="${820 + f * 150}" width="${ANCHO + 600}" height="150" fill="${['#1c1626', '#241c30', '#2c2238'][f]}" stroke="${T}" stroke-width="7"/>`;
    for (let x = -100; x < ANCHO + 200; x += 70 + az() * 30) s += `<g fill="#0c0a12" stroke="${T}" stroke-width="3"><circle cx="${x.toFixed(0)}" cy="${(850 + f * 150 + Math.sin(t * 3 + x) * 3).toFixed(0)}" r="24"/><rect x="${(x - 26).toFixed(0)}" y="${(872 + f * 150).toFixed(0)}" width="52" height="${60}" rx="12"/></g>`;
  }
  const bandera = (x, c) => `<g stroke="${T}" stroke-width="7" stroke-linejoin="round"><rect x="${x - 6}" y="380" width="12" height="480" fill="#3a2a22"/><path d="M${x + 6} 400 Q${x + 120 + Math.sin(t * 2 + x) * 16} 430 ${x + 200} 400 L${x + 200} 640 Q${x + 120} 670 ${x + 6} 640 Z" fill="${c}"/><circle cx="${x + 104}" cy="520" r="44" fill="none" stroke="${ORO}" stroke-width="8"/><path d="M${x + 104} 462 V578 M${x + 46} 520 H${x + 162}" stroke="${ORO}" stroke-width="7"/></g>`;
  return s + bandera(300, '#8a1c24') + bandera(900, '#2a3a7a') + bandera(2300, '#8a1c24') + bandera(2900, '#2a3a7a');
}
function arenaMedio(luz, t) {
  let s = `<rect x="-300" y="1260" width="${ANCHO + 600}" height="900" fill="#4a4048" stroke="${T}" stroke-width="8"/>
    <ellipse cx="1700" cy="1700" rx="1500" ry="330" fill="#6a6068" stroke="${T}" stroke-width="10"/><ellipse cx="1700" cy="1700" rx="1260" ry="270" fill="#7a7078" stroke="${T}" stroke-width="7"/>
    <ellipse cx="1700" cy="1700" rx="620" ry="130" fill="none" stroke="#a89080" stroke-width="10" stroke-dasharray="60 30"/>`;
  s += `<g stroke="${T}" stroke-width="9" stroke-linejoin="round">${[240, 3160].map((x) => `<rect x="${x - 70}" y="760" width="140" height="760" fill="#8a8088"/><rect x="${x - 100}" y="720" width="200" height="60" fill="#9a9098"/><rect x="${x - 100}" y="1480" width="200" height="60" fill="#9a9098"/>`).join('')}</g>`;
  s += antorcha(560, 1460, t, 300) + antorcha(2840, 1460, t, 300) + antorcha(1100, 1380, t, 220) + antorcha(2300, 1380, t, 220);
  return s + resplandor(560, 1100, 600, { color: '#ff9a3a', op: 0.4, t }) + resplandor(2840, 1100, 600, { color: '#ff9a3a', op: 0.4, t }) + resplandor(1700, 1650, 900, { color: '#ffb070', op: 0.14, t });
}
// primer plano: piedras y un brasero muy cerca de la cámara (salen desenfocados) + chispas y humo
const arenaFrente = (luz, t) => `<g stroke="${T}" stroke-width="10"><path d="M-100 1960 L-60 1740 L200 1700 L320 1960 Z" fill="#2a2230"/><path d="M3150 1960 L3250 1730 L3480 1720 L3520 1960 Z" fill="#2a2230"/>
  <path d="M700 2000 L760 1790 L980 1760 L1080 2000 Z" fill="#241c28"/><path d="M2380 2000 L2440 1800 L2600 1780 L2700 2000 Z" fill="#241c28"/>
  <path d="M1500 2000 L1540 1880 L1680 1870 L1720 2000 Z" fill="#2e2432"/></g>`
  + humo(560, 1300, t, { op: 0.25 }) + humo(2840, 1300, t, { op: 0.25 })
  + chispas(26, 127, t, 200, 3000, 1900, 1300, 9) + niebla(1930, 200, { op: 0.35, t, vel: 10 });
export const arena = texturizar(lugar('arena', arenaFondo, arenaMedio, arenaFrente,
  { centro: { x: 1700, y: 1650, capa: 'medio' }, banderas: { x: 1700, y: 540, capa: 'fondo' }, publico: { x: 1700, y: 950, capa: 'fondo' } },
  [{ x: 560, y: 1100, r: 600, capa: 'medio' }, { x: 2840, y: 1100, r: 600, capa: 'medio' }], arenaCielo), {
  fondo: () => manchas({ x: -300, y: -300, w: ANCHO + 600, h: 1300 }, { n: 28, op: 0.3, tam: 300, semilla: 123, claras: 0.2 }),
  medio: (luz, t) => manchas({ x: -300, y: 1260, w: ANCHO + 600, h: 800 }, { n: 36, op: 0.3, tam: 220, semilla: 124 }) + piedras({ x: 500, y: 1560, w: 2400, h: 340 }, { n: 22, semilla: 125, color: '#8a8088' }) + trazos({ x: 500, y: 1580, w: 2400, h: 300 }, { n: 120, op: 0.22, largo: 70, ang: -4, ancho: 6, semilla: 126, color: '#2a2024' }) + polvo({ x: 1000, y: 1100, w: 1400, h: 500 }, t, { n: 24 }),
});

// ======================= GUARIDA DE SOMBRAS VERDES (escenas 10 y 11) =======================
function sombrasFondo(luz, t) {
  let s = cielo('cSom', [[0, '#020806'], [0.6, '#08201a'], [1, '#12362a']], 1500);
  for (let i = 0; i < 6; i++) s += `<g stroke="${T}" stroke-width="9"><rect x="${300 + i * 560}" y="200" width="180" height="1300" fill="#0c1a16"/><rect x="${260 + i * 560}" y="170" width="260" height="60" fill="#12261f"/></g>`;
  const az = azarFijo(131); let o = '';
  for (let i = 0; i < 26; i++) { const u = (t * 0.1 + az()) % 1; o += `<circle cx="${(az() * ANCHO).toFixed(0)}" cy="${(1400 - u * 1200).toFixed(0)}" r="${(6 + az() * 10).toFixed(0)}" fill="#4cff9a" opacity="${(0.7 * Math.sin(u * Math.PI)).toFixed(2)}"/>`; }
  let cadenas = ''; for (let i = 0; i < 7; i++) cadenas += `<path d="M${200 + i * 480} 0 V${300 + (i % 3) * 120}" stroke="#2a3a34" stroke-width="12" stroke-dasharray="26 12"/>`;
  return s + o + cadenas + niebla(1300, 320, { op: 0.55, t, vel: 14 });
}
function sombrasMedio(luz, t) {
  let s = `<rect x="-300" y="1450" width="${ANCHO + 600}" height="800" fill="#0e1e1a" stroke="${T}" stroke-width="8"/>`;
  // círculo de runas
  s += `<ellipse cx="1700" cy="1700" rx="900" ry="190" fill="none" stroke="#4cff9a" stroke-width="12" opacity=".8"/><ellipse cx="1700" cy="1700" rx="700" ry="146" fill="none" stroke="#4cff9a" stroke-width="7" stroke-dasharray="40 24" stroke-dashoffset="${(t * 30).toFixed(0)}" opacity=".7"/>`;
  for (let i = 0; i < 10; i++) { const a = (i / 10) * Math.PI * 2; s += `<path transform="translate(${(1700 + Math.cos(a) * 800).toFixed(0)} ${(1700 + Math.sin(a) * 168).toFixed(0)})" d="M-18 14 L0 -22 L18 14 M-10 2 H10" fill="none" stroke="#4cff9a" stroke-width="7" stroke-linecap="round" opacity="${(0.55 + 0.4 * Math.sin(t * 3 + i)).toFixed(2)}"/>`; }
  s += `<g stroke="${T}" stroke-width="8" stroke-linejoin="round">${[420, 2980].map((x) => `<path d="M${x - 120} 1620 L${x - 90} 1100 L${x + 90} 1100 L${x + 120} 1620 Z" fill="#14281f"/><path d="M${x - 90} 1100 L${x} 980 L${x + 90} 1100 Z" fill="#1c3a2c"/>`).join('')}</g>`;
  return s + resplandor(1700, 1700, 1000, { color: '#4cff9a', op: 0.3, t }) + resplandor(420, 1250, 420, { color: '#4cff9a', op: 0.3, t }) + resplandor(2980, 1250, 420, { color: '#4cff9a', op: 0.3, t });
}
export const sombras = texturizar(lugar('sombras', sombrasFondo, sombrasMedio, (luz, t) => niebla(1850, 300, { op: 0.5, t, vel: 16 }) + `<g stroke="${T}" stroke-width="10"><path d="M-100 1960 L-40 1620 L200 1560 L360 1960 Z" fill="#050d0a"/><path d="M3100 1960 L3200 1600 L3420 1580 L3520 1960 Z" fill="#050d0a"/></g>`,
  { centro: { x: 1700, y: 1600, capa: 'medio' }, runas: { x: 1700, y: 1700, capa: 'medio' } }, [{ x: 1700, y: 1700, r: 900, capa: 'medio' }]), {
  fondo: () => manchas({ x: -300, y: -300, w: ANCHO + 600, h: 1500 }, { n: 32, op: 0.3, tam: 320, semilla: 132, claras: 0.1 }),
  medio: (luz, t) => manchas({ x: -300, y: 1450, w: ANCHO + 600, h: 700 }, { n: 32, op: 0.32, tam: 220, semilla: 133 }) + piedras({ x: -300, y: 1500, w: ANCHO + 600, h: 440 }, { n: 18, semilla: 134, color: '#24382f' }) + polvo({ x: 800, y: 800, w: 1800, h: 800 }, t, { n: 36, op: 0.8 }),
});
