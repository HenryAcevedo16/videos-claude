// LUGARES de la segunda parte de Teutoburgo.
//   campamento          → campamento romano al atardecer: tiendas, tienda del general, fogata
//   bosqueOscuro(op)    → bosque de Teutoburgo: camino de barro entre árboles enormes
//        op.ojosDesde   → segundo en que aparecen ojos entre los árboles
//        op.restos      → después de la batalla: escudos tirados y el águila clavada en el barro
// La lluvia no es del lugar: se dibuja encima de la pantalla (ver la escena).
import { T, azarFijo, clamp } from '../util.mjs';

const ANCHO = 3400, ALTO = 1920;

// ======================= CAMPAMENTO =======================
function tienda(x, y, w, h, c = '#d9c49a', borde = '#b89a6a') {
  return `<g stroke="${T}" stroke-width="8" stroke-linejoin="round">
    <path d="M${x - w / 2} ${y} L${x} ${y - h} L${x + w / 2} ${y} Z" fill="${c}"/>
    <path d="M${x} ${y - h} L${x + w / 2} ${y} L${x + w * 0.18} ${y} Z" fill="#000" opacity=".15" stroke="none"/>
    <path d="M${x - w * 0.12} ${y} L${x} ${y - h * 0.55} L${x + w * 0.12} ${y} Z" fill="#4a3424"/>
    <line x1="${x - w / 2}" y1="${y - 4}" x2="${x + w / 2}" y2="${y - 4}" stroke="${borde}" stroke-width="10"/></g>`;
}

function campFondo(luz, t) {
  let s = `<defs><linearGradient id="cieloCamp" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4a3a6a"/><stop offset=".6" stop-color="#d9825a"/><stop offset="1" stop-color="#f2b47a"/></linearGradient></defs>
    <rect x="-300" y="-100" width="${ANCHO + 600}" height="1500" fill="url(#cieloCamp)"/>
    <circle cx="2600" cy="900" r="150" fill="#ffd98a" opacity=".9"/>`;
  // colinas con bosque oscuro (Germania al fondo)
  s += `<path d="M-300 1100 Q400 880 1100 1020 Q1800 860 2500 1000 Q3100 900 3700 1040 L3700 1500 L-300 1500 Z" fill="#3e4f3a" stroke="${T}" stroke-width="8"/>`;
  const az = azarFijo(11);
  for (let i = 0; i < 40; i++) {
    const x = -200 + i * 95 + az() * 40, y = 1040 + az() * 60, h = 110 + az() * 70;
    s += `<path d="M${x - h * 0.3} ${y} L${x} ${y - h} L${x + h * 0.3} ${y} Z" fill="#2f3f2e" stroke="${T}" stroke-width="5" stroke-linejoin="round"/>`;
  }
  // empalizada
  for (let x = -260; x < ANCHO + 300; x += 60) s += `<path d="M${x} 1260 L${x} 1110 L${x + 25} 1080 L${x + 50} 1110 L${x + 50} 1260 Z" fill="#8a6a42" stroke="${T}" stroke-width="6" stroke-linejoin="round"/>`;
  s += `<rect x="-300" y="1170" width="${ANCHO + 600}" height="18" fill="#6a4a2a" stroke="${T}" stroke-width="5"/>`;
  // fila de tiendas
  for (let i = 0; i < 9; i++) s += tienda(150 + i * 400, 1420, 300, 230);
  return s;
}

function campMedio(luz, t) {
  let s = `<rect x="-200" y="1380" width="${ANCHO + 400}" height="700" fill="#8a7a4a" stroke="${T}" stroke-width="8"/>`;
  const az = azarFijo(23);
  for (let i = 0; i < 50; i++) s += `<path d="M${az() * ANCHO} ${1420 + az() * 480} l10 -22 l10 22" fill="none" stroke="#6f6238" stroke-width="5"/>`;
  // tienda del general (pretorio) con estandarte
  s += `<g stroke="${T}" stroke-width="10" stroke-linejoin="round">
    <path d="M500 1540 L560 1060 L1340 1060 L1400 1540 Z" fill="#e6d3a8"/>
    <path d="M520 1080 L950 860 L1380 1080 Z" fill="#c9302c"/>
    <path d="M870 1540 L950 1180 L1030 1540 Z" fill="#4a3424"/>
    <path d="M560 1140 L1340 1140" stroke="#c9302c" stroke-width="22"/></g>`;
  s += `<g stroke="${T}" stroke-width="7" stroke-linejoin="round">
    <line x1="1520" y1="1560" x2="1520" y2="900" stroke-width="12"/>
    <rect x="1440" y="930" width="160" height="200" fill="#a8231f"/>
    <text x="1520" y="1050" text-anchor="middle" font-family="Georgia, serif" font-weight="700" font-size="52" fill="#f2c14e" stroke="none">SPQR</text>
    <circle cx="1520" cy="890" r="22" fill="#e0b040"/></g>`;
  // fogata
  const ll = 1 + 0.14 * Math.sin(t * 13) + 0.08 * Math.sin(t * 29);
  s += `<g stroke="${T}" stroke-width="8" stroke-linejoin="round">
    <path d="M2380 1600 L2560 1560 M2380 1560 L2560 1600" stroke="#5a3a22" stroke-width="22" stroke-linecap="round"/>
    <path transform="translate(2470 1570) scale(${ll})" d="M0 -190 Q-90 -80 -40 0 L40 0 Q90 -80 0 -190 Z" fill="#ff8a2a"/>
    <path transform="translate(2470 1570) scale(${ll * 0.6})" d="M0 -170 Q-50 -70 0 0 Q50 -70 0 -170 Z" fill="#ffe27a" stroke="none"/></g>`;
  return s;
}

function campFrente() {
  return `<g stroke="${T}" stroke-width="10" stroke-linejoin="round">
    <rect x="3050" y="1580" width="220" height="300" rx="30" fill="#8a5a2a"/>
    <path d="M3050 1660 L3270 1660 M3050 1800 L3270 1800" stroke-width="12"/>
    <path d="M-100 1700 L200 1640 L220 1900 L-100 1900 Z" fill="#6a5a3a"/></g>`;
}

const campamentoBase = {
  nombre: 'campamento', ancho: ANCHO, alto: ALTO, suelo: 1600,
  capas: [
    { nombre: 'fondo', p: 0.7, dibujar: campFondo },
    { nombre: 'medio', p: 1, dibujar: campMedio },
    { nombre: 'personajes', p: 1 },
    { nombre: 'frente', p: 1.3, dibujar: campFrente },
  ],
  marcas: {
    todo: { x: 1700, y: 1100, capa: 'medio' },
    tienda: { x: 950, y: 1200, capa: 'medio' },
    fuego: { x: 2470, y: 1480, capa: 'medio' },
  },
  brillos: [{ x: 2470, y: 1480, r: 520, capa: 'medio' }],
};

// ======================= BOSQUE DE TEUTOBURGO =======================
function pino(x, y, h, c1, c2) {
  // tres pisos de ramas con borde en zigzag; lado derecho en sombra y una línea de luz a la izquierda
  let s = `<rect x="${x - h * 0.05}" y="${y - h * 0.3}" width="${h * 0.1}" height="${h * 0.3}" fill="#3a2618" stroke="${T}" stroke-width="8"/>
    <path d="M${x - h * 0.02} ${y - h * 0.28} L${x - h * 0.02} ${y - 10}" stroke="#20140a" stroke-width="6"/>`;
  const pisos = [[0.26, 0.62, 0.32, c1], [0.48, 0.84, 0.27, c2], [0.68, 1.06, 0.2, c2]];
  for (const [b, tp, an, c] of pisos) {
    const yb = y - h * b, yt = y - h * tp, w = h * an;
    let borde = '';
    for (let k = 0; k <= 6; k++) borde += ` L${(x - w + (2 * w * k) / 6).toFixed(0)} ${(yb + (k % 2 ? -h * 0.03 : 0)).toFixed(0)}`;
    s += `<path d="M${x} ${yt} L${x - w} ${yb}${borde.slice(borde.indexOf('L', 2))} L${x + w} ${yb} Z" fill="${c}" stroke="${T}" stroke-width="8" stroke-linejoin="round"/>
      <path d="M${x} ${yt} L${x + w} ${yb} L${x + w * 0.1} ${yb - h * 0.02} Z" fill="#000" opacity=".22"/>
      <path d="M${x - 6} ${yt + h * 0.05} L${x - w * 0.6} ${yb - h * 0.04}" stroke="#fff" stroke-width="6" opacity=".12" stroke-linecap="round"/>
      <path d="M${x - w * 0.5} ${yb - h * 0.06} l${w * 0.2} ${-h * 0.04} M${x + w * 0.2} ${yb - h * 0.05} l${w * 0.2} ${-h * 0.03}" stroke="#000" stroke-width="5" opacity=".25" stroke-linecap="round"/>`;
  }
  return s;
}

function bosqueOscuroBase(op = {}) {
  const ojos = (t) => {
    if (op.ojosDesde == null || t < op.ojosDesde) return '';
    let s = '';
    const az = azarFijo(99);
    for (let i = 0; i < 24; i++) {
      const x = i < 14 ? 1250 + az() * 900 : 200 + az() * 3000, y = 700 + az() * 330, d = op.ojosDesde + i * 0.09;
      const a = clamp((t - d) / 0.2, 0, 1);
      const parp = ((t + i * 0.7) % 2.6) < 0.1 ? 0.15 : 1;
      if (a > 0) s += `<g opacity="${a}" transform="translate(${x} ${y}) scale(1.8 ${1.8 * parp})">
        <path d="M-40 0 Q-26 -14 -12 0 Q-26 8 -40 0 Z M12 0 Q26 -14 40 0 Q26 8 12 0 Z" fill="#ffe04a"/>
        <circle cx="-26" cy="-1" r="4" fill="#1b1b1f"/><circle cx="26" cy="-1" r="4" fill="#1b1b1f"/></g>`;
    }
    return s;
  };

  function fondo(luz, t) {
    let s = `<rect x="-300" y="-100" width="${ANCHO + 600}" height="1500" fill="#2a3530"/>`;
    const az = azarFijo(31);
    for (let i = 0; i < 44; i++) {
      const x = -250 + i * 90 + az() * 40;
      s += `<rect x="${x}" y="-100" width="${40 + az() * 30}" height="1400" fill="#1f2a24"/>`;
    }
    for (let x = -300; x < ANCHO + 300; x += 150) s += pino(x, 1250, 700 + ((x * 7) % 200), '#22342a', '#2a4032');
    return s;
  }

  function medio(luz, t) {
    let s = `<rect x="-200" y="1200" width="${ANCHO + 400}" height="900" fill="#3a4a2a" stroke="${T}" stroke-width="8"/>
      <path d="M-200 1360 Q1700 1320 ${ANCHO + 200} 1360 L${ANCHO + 200} 1800 Q1700 1840 -200 1800 Z" fill="#5a4028" stroke="${T}" stroke-width="8"/>`;
    const az = azarFijo(8);
    // charcos que tiemblan con la lluvia
    for (let i = 0; i < 22; i++) {
      const x = az() * ANCHO, y = 1400 + az() * 360, w = 80 + az() * 120;
      s += `<ellipse cx="${x}" cy="${y}" rx="${w}" ry="${w * 0.18}" fill="#6a7a80" opacity=".7"/>`;
      const r = ((t * 1.3 + i * 0.37) % 1);
      s += `<ellipse cx="${x + w * 0.2}" cy="${y}" rx="${w * 0.5 * r}" ry="${w * 0.09 * r}" fill="none" stroke="#a8b8c0" stroke-width="3" opacity="${1 - r}"/>`;
    }
    for (let x = -100; x < ANCHO + 200; x += 380) s += pino(x + (x % 3) * 30, 1290, 900, '#2a4a30', '#335a3a');
    s += ojos(t);
    // después de la batalla: escudos tirados, lanzas rotas y el águila clavada en el barro
    if (op.restos) {
      const az2 = azarFijo(55);
      for (let i = 0; i < 9; i++) {
        const x = 300 + i * 340 + az2() * 80, y = 1500 + az2() * 220, r = -40 + az2() * 80;
        s += `<g transform="translate(${x} ${y}) rotate(${r}) scale(.8 .5)" stroke="${T}" stroke-width="10"><rect x="-58" y="-90" width="116" height="170" rx="18" fill="#8a2a24"/><circle cx="0" cy="-5" r="18" fill="#9a7a3a"/></g>
          <line x1="${x + 60}" y1="${y - 10}" x2="${x + 200}" y2="${y - 60 + az2() * 60}" stroke="${T}" stroke-width="14" stroke-linecap="round"/>
          <line x1="${x + 60}" y1="${y - 10}" x2="${x + 200}" y2="${y - 60 + az2() * 60}" stroke="#7a5a3a" stroke-width="6" stroke-linecap="round"/>`;
      }
      s += `<g transform="translate(1700 1640) rotate(-14)">
        <line x1="0" y1="40" x2="0" y2="-400" stroke="${T}" stroke-width="18" stroke-linecap="round"/><line x1="0" y1="40" x2="0" y2="-400" stroke="#7a5a3a" stroke-width="9"/>
        <rect x="-44" y="-430" width="88" height="24" rx="6" fill="#9a7a3a" stroke="${T}" stroke-width="6"/>
        <g stroke="${T}" stroke-width="6" stroke-linejoin="round" fill="#b8963a">
          <path d="M-8 -436 Q-90 -500 -110 -570 Q-60 -540 -40 -560 Q-30 -520 -8 -500 Z"/><path d="M8 -436 Q90 -500 110 -570 Q60 -540 40 -560 Q30 -520 8 -500 Z"/>
          <ellipse cx="0" cy="-472" rx="20" ry="38"/><circle cx="0" cy="-520" r="17"/></g>
        <path d="M-120 30 Q0 -10 120 30 Q0 60 -120 30 Z" fill="#4a3020" stroke="${T}" stroke-width="6"/></g>`;
    }
    return s;
  }

  function frente() {
    const tronco = (x, w) => `<rect x="${x}" y="-200" width="${w}" height="2400" fill="#2a1c12" stroke="${T}" stroke-width="12"/>
      <path d="M${x + w * 0.35} -200 L${x + w * 0.35} 2200" stroke="#1a120a" stroke-width="10"/>`;
    let s = tronco(-200, 280) + tronco(3330, 320);
    for (const [x, y] of [[300, 2000], [2950, 2010], [1500, 2060]])
      for (let i = 0; i < 5; i++) s += `<path d="M${x} ${y} Q${x + (i - 2) * 70} ${y - 180} ${x + (i - 2) * 140} ${y - 220 + Math.abs(i - 2) * 50}" fill="none" stroke="#1f4a26" stroke-width="24" stroke-linecap="round"/>`;
    return s;
  }

  return {
    nombre: 'bosque', ancho: ANCHO, alto: ALTO, suelo: 1600,
    capas: [
      { nombre: 'fondo', p: 0.6, dibujar: fondo },
      { nombre: 'medio', p: 1, dibujar: medio },
      { nombre: 'personajes', p: 1 },
      { nombre: 'frente', p: 1.35, dibujar: frente },
    ],
    marcas: {
      todo: { x: 1700, y: 1100, capa: 'medio' },
      columna: { x: 1700, y: 1300, capa: 'medio' },
      arboles: { x: 1700, y: 1000, capa: 'fondo' },
      barro: { x: 1700, y: 1560, capa: 'medio' },
      aguila: { x: 1640, y: 1300, capa: 'medio' },
    },
  };
}

// ---- textura y detalle (pintado) ----
import { texturizar, manchas, trazos, vetas, hierba, piedras, hojas, niebla, rayos, resplandor, humo, pajaros, polvo, salpicaduras } from '../textura.mjs';

function cajas(x, y) {
  return `<g stroke="${T}" stroke-width="7" stroke-linejoin="round">
    <rect x="${x}" y="${y - 150}" width="170" height="150" fill="#9a6a3a"/><path d="M${x} ${y - 150} L${x + 170} ${y} M${x + 170} ${y - 150} L${x} ${y}" stroke="#6a4220" stroke-width="8"/>
    <rect x="${x + 40}" y="${y - 270}" width="130" height="120" fill="#a8783e"/><path d="M${x + 40} ${y - 210} L${x + 170} ${y - 210}" stroke="#6a4220" stroke-width="8"/></g>`;
}
function armas(x, y) {
  let s = `<g stroke="${T}" stroke-width="7" stroke-linejoin="round"><path d="M${x} ${y} L${x + 40} ${y - 260} M${x + 260} ${y} L${x + 220} ${y - 260} M${x + 20} ${y - 130} L${x + 240} ${y - 130}" stroke="#6a4220" stroke-width="14"/></g>`;
  for (let k = 0; k < 5; k++) s += `<g stroke="${T}" stroke-width="6"><line x1="${x + 30 + k * 48}" y1="${y}" x2="${x + 50 + k * 44}" y2="${y - 380}" stroke-width="12"/><line x1="${x + 30 + k * 48}" y1="${y}" x2="${x + 50 + k * 44}" y2="${y - 380}" stroke="#8a5a2a" stroke-width="5"/><path d="M${x + 40 + k * 44} ${y - 380} l10 -50 l10 50 Z" fill="#b8bec6" stroke-linejoin="round"/></g>`;
  return s;
}
function lena(x, y) {
  let s = '';
  for (let k = 0; k < 6; k++) { const yy = y - (k % 3) * 34 - (k > 2 ? 34 : 0), xx = x + (k % 3) * 60 + (k > 2 ? 30 : 0); s += `<g stroke="${T}" stroke-width="6"><rect x="${xx}" y="${yy - 30}" width="160" height="34" rx="16" fill="#7a5230"/><ellipse cx="${xx + 160}" cy="${yy - 13}" rx="14" ry="17" fill="#c9a06a"/></g>`; }
  return s;
}

const campamentoT = texturizar(campamentoBase, {
  fondo: () => manchas({ x: -300, y: -100, w: ANCHO + 600, h: 1000 }, { n: 50, op: 0.36, tam: 320, semilla: 71, claras: 0.6 })
    + [[600, 300], [1500, 180], [2400, 360], [3100, 220]].map(([x, y]) => `<g fill="#f2c8a0" opacity=".55"><ellipse cx="${x}" cy="${y}" rx="260" ry="50"/><ellipse cx="${x + 120}" cy="${y - 30}" rx="150" ry="50"/><ellipse cx="${x - 110}" cy="${y - 10}" rx="120" ry="38"/></g>`).join('')
    + niebla(1090, 220, { op: 0.6 })
    + Array.from({ length: 9 }, (_, i) => trazos({ x: 30 + i * 400, y: 1220, w: 240, h: 190 }, { n: 14, op: 0.36, largo: 120, ang: 70 - (i % 2) * 140, ancho: 5, color: '#6a4a2a', semilla: 80 + i })).join('')
    + vetas({ x: -260, y: 1090, w: ANCHO + 560, h: 170 }, { n: 10, op: 0.45, vertical: false, semilla: 72 }),
  medio: () => manchas({ x: -200, y: 1380, w: ANCHO + 400, h: 640 }, { n: 50, op: 0.36, tam: 220, semilla: 73 })
    + trazos({ x: -200, y: 1390, w: ANCHO + 400, h: 600 }, { n: 260, op: 0.32, largo: 36, ang: -80, ancho: 6, color: '#4a4a22', semilla: 74 })
    + hierba(-200, ANCHO + 200, 1400, { semilla: 75, alto: 40, color: '#5a6a2a', claro: '#7a8a3a' })
    + piedras({ x: -200, y: 1450, w: ANCHO + 400, h: 500 }, { n: 22, semilla: 76 })
    + trazos({ x: 520, y: 1080, w: 860, h: 440 }, { n: 40, op: 0.32, largo: 200, ang: 92, ancho: 7, color: '#8a6a3a', semilla: 77 })
    + cajas(150, 1600) + armas(2750, 1600) + lena(2150, 1660),
});

function bosqueOscuroT(op = {}) {
  return texturizar(bosqueOscuroBase(op), {
    fondo: () => niebla(1150, 300, { op: 0.58 }) + niebla(800, 200, { op: 0.32 })
      + trazos({ x: -300, y: -100, w: ANCHO + 600, h: 1350 }, { n: 300, op: 0.22, largo: 120, ang: -90, ancho: 6, color: '#0e1612', semilla: 91, varia: 6 }),
    medio: () => manchas({ x: -200, y: 1200, w: ANCHO + 400, h: 800 }, { n: 50, op: 0.45, tam: 220, semilla: 92 })
      + trazos({ x: -200, y: 1360, w: ANCHO + 400, h: 440 }, { n: 140, op: 0.36, largo: 120, ang: 0, ancho: 9, color: '#3a2412', semilla: 93, varia: 8 })
      + hierba(-200, ANCHO + 200, 1360, { semilla: 94, alto: 50, color: '#24401f', claro: '#33552a' })
      + hierba(-200, ANCHO + 200, 1810, { semilla: 95, alto: 70, color: '#24401f', claro: '#33552a' })
      + hojas({ x: -200, y: 1370, w: ANCHO + 400, h: 430 }, { n: 70, semilla: 96 })
      + piedras({ x: -200, y: 1380, w: ANCHO + 400, h: 420 }, { n: 16, color: '#6a6a62', semilla: 97 })
      // setas y raíces
      + [[420, 1300], [1180, 1310], [2240, 1300], [3020, 1305]].map(([x, y]) => `<g stroke="${T}" stroke-width="5"><rect x="${x - 6}" y="${y - 30}" width="12" height="30" fill="#e8dcc0"/><path d="M${x - 28} ${y - 26} Q${x} ${y - 66} ${x + 28} ${y - 26} Z" fill="#b8302c"/><circle cx="${x - 8}" cy="${y - 40}" r="4" fill="#fff" stroke="none"/></g>
        <path d="M${x + 60} ${y + 10} q40 -30 90 -10 q30 14 70 0" fill="none" stroke="#3a2618" stroke-width="14" stroke-linecap="round"/>`).join(''),
    frente: () => vetas({ x: -200, y: -200, w: 280, h: 2400 }, { n: 9, op: 0.6, color: '#0a0604', vertical: true, semilla: 98 })
      + vetas({ x: 3330, y: -200, w: 320, h: 2400 }, { n: 9, op: 0.6, color: '#0a0604', vertical: true, semilla: 99 })
      + manchas({ x: -200, y: 400, w: 280, h: 1400 }, { n: 8, op: 0.6, tam: 90, semilla: 100, claras: 0 })
      + `<g fill="#3a5a2a" opacity=".8"><ellipse cx="40" cy="900" rx="60" ry="140"/><ellipse cx="3420" cy="1200" rx="70" ry="160"/></g>`,
  });
}

// ---- más detalle: objetos, luz y vida ----
const torre = (x, t) => {
  const ola = Math.sin(t * 4 + x) * 14;
  return `<g stroke="${T}" stroke-width="7" stroke-linejoin="round">
    <path d="M${x - 70} 1260 L${x - 50} 860 M${x + 70} 1260 L${x + 50} 860 M${x - 64} 1160 L${x + 64} 1060 M${x + 64} 1160 L${x - 64} 1060" stroke="#6a4a2a" stroke-width="14"/>
    <rect x="${x - 90}" y="820" width="180" height="50" fill="#8a6a42"/><path d="M${x - 100} 820 L${x} 740 L${x + 100} 820 Z" fill="#7a4a26"/>
    <path d="M${x} 740 L${x} 620" stroke-width="6"/><path d="M${x} 620 Q${x + 60} ${620 + ola * 0.3} ${x + 110} ${630 + ola} L${x + 100} 680 Q${x + 50} ${670 + ola * 0.3} ${x} 680 Z" fill="#c9302c"/></g>`;
};
const olla = (x, y, t) => `<g stroke="${T}" stroke-width="7" stroke-linejoin="round">
    <path d="M${x - 150} ${y + 30} L${x} ${y - 330} L${x + 150} ${y + 30}" fill="none" stroke="#5a3a22" stroke-width="14"/>
    <path d="M${x} ${y - 330} L${x} ${y - 230}" stroke-width="5"/>
    <path d="M${x - 80} ${y - 230} Q${x - 90} ${y - 140} ${x} ${y - 130} Q${x + 90} ${y - 140} ${x + 80} ${y - 230} Z" fill="#3a3a3a"/>
    <ellipse cx="${x}" cy="${y - 230}" rx="80" ry="16" fill="#8a6a3a"/></g>` + humo(x, y - 250, t, { n: 6, alto: 500, color: '#d8d0c8', op: 0.3, tam: 40 });
const escudosApilados = (x, y) => [0, 1, 2].map((k) => `<g transform="translate(${x + k * 50} ${y}) rotate(${-12 + k * 6})" stroke="${T}" stroke-width="7"><rect x="-58" y="-170" width="116" height="170" rx="18" fill="#b8302c"/><rect x="-46" y="-158" width="92" height="146" rx="12" fill="none" stroke="#f2c14e" stroke-width="5"/><circle cx="0" cy="-85" r="16" fill="#c9973a"/></g>`).join('');
const cubo = (x, y) => `<g stroke="${T}" stroke-width="6"><path d="M${x - 40} ${y - 80} L${x + 40} ${y - 80} L${x + 30} ${y} L${x - 30} ${y} Z" fill="#8a5a2a"/><path d="M${x - 36} ${y - 50} L${x + 36} ${y - 50}" stroke-width="5"/><path d="M${x - 40} ${y - 80} Q${x} ${y - 140} ${x + 40} ${y - 80}" fill="none"/></g>`;

export const campamento = texturizar(campamentoT, {
  fondo: (luz, t) => torre(250, t) + torre(3150, t) + pajaros(0, 260, t, { n: 6, vel: 70 })
    + humo(1350, 1200, t, { n: 6, alto: 700, color: '#b8a8a0', op: 0.25, tam: 50 }) + humo(2950, 1200, t + 1.3, { n: 6, alto: 700, color: '#b8a8a0', op: 0.22, tam: 50 })
    + rayos(2300, 700, { n: 3, ang: -20, largo: 1200, ancho: 200, sep: 260, color: '#ffd9a0', op: 0.12, t }),
  medio: (luz, t) => `<ellipse cx="2470" cy="1600" rx="420" ry="80" fill="#ff9a3a" opacity=".18"/>`
    + olla(2470, 1570, t) + escudosApilados(1380, 1560) + cubo(1800, 1560)
    + `<g stroke="${T}" stroke-width="7"><rect x="215" y="1308" width="90" height="60" rx="20" fill="#c9973a"/><path d="M215 1330 Q260 1270 305 1330" fill="#e0453a"/></g>`
    + `<g stroke="${T}" stroke-width="8"><rect x="3330" y="1300" width="40" height="300" fill="#6a4a2a"/><path d="M3300 1360 L3400 1360" stroke-width="12"/></g>`
    + resplandor(2470, 1450, 520, { color: '#ffa040', op: 0.4, t }),
  frente: () => `<g stroke="${T}" stroke-width="10" opacity=".9"><path d="M3000 2100 L2800 1700" stroke="#c8b890" stroke-width="10"/><rect x="2770" y="1690" width="30" height="80" fill="#7a5a3a"/></g>`
    + hierba(-200, 900, 1950, { semilla: 77, alto: 140, paso: 60, color: '#4a5a22', claro: '#6a7a2a' }),
});

const helecho = (x, y, k = 1) => {
  let d = '';
  for (let i = 0; i < 7; i++) {
    const a = (-150 + i * 20) * Math.PI / 180, l = 180 * k * (0.8 + (i % 2) * 0.3);
    const ex = x + Math.cos(a) * l, ey = y + Math.sin(a) * l;
    d += `M${x} ${y} Q${(x + Math.cos(a) * l * 0.5).toFixed(0)} ${(y + Math.sin(a) * l * 0.7 - 30).toFixed(0)} ${ex.toFixed(0)} ${ey.toFixed(0)} `;
  }
  return `<path d="${d}" fill="none" stroke="${T}" stroke-width="${22 * k}" stroke-linecap="round"/><path d="${d}" fill="none" stroke="#2f5a2a" stroke-width="${14 * k}" stroke-linecap="round"/>`;
};
const tronco = (x, y) => `<g stroke="${T}" stroke-width="8" stroke-linejoin="round">
    <rect x="${x}" y="${y - 90}" width="560" height="90" rx="40" fill="#4a3020"/><ellipse cx="${x + 560}" cy="${y - 45}" rx="34" ry="45" fill="#8a6a42"/>
    <ellipse cx="${x + 560}" cy="${y - 45}" rx="18" ry="26" fill="none" stroke="#5a3a22" stroke-width="4"/>
    <path d="M${x + 40} ${y - 90} Q${x + 160} ${y - 130} ${x + 300} ${y - 92} Q${x + 380} ${y - 120} ${x + 470} ${y - 90}" fill="#3a6a2a"/>
    <path d="M${x + 80} ${y - 50} L${x + 500} ${y - 50}" stroke="#2a1a10" stroke-width="5" opacity=".6"/></g>`;
const roca = (x, y, w) => `<g stroke="${T}" stroke-width="8" stroke-linejoin="round"><path d="M${x - w} ${y} Q${x - w} ${y - w * 0.9} ${x - w * 0.2} ${y - w} Q${x + w * 0.8} ${y - w * 0.9} ${x + w} ${y} Z" fill="#5a5a55"/>
    <path d="M${x - w * 0.7} ${y - w * 0.55} Q${x - w * 0.2} ${y - w * 1.05} ${x + w * 0.5} ${y - w * 0.85}" fill="none" stroke="#3a6a2a" stroke-width="${w * 0.25}" stroke-linecap="round"/>
    <path d="M${x + w * 0.2} ${y - w * 0.8} L${x + w} ${y}" stroke="#000" stroke-width="${w * 0.5}" opacity=".15"/></g>`;
const lianas = (t) => {
  let s = '';
  for (const [x, l] of [[60, 700], [180, 420], [3420, 600], [3560, 380], [1700, 260]]) {
    const sw = Math.sin(t * 0.8 + x) * 14;
    s += `<path d="M${x} -150 Q${x + sw} ${l / 2} ${x + sw * 1.5} ${l}" fill="none" stroke="#1f3a1a" stroke-width="16" stroke-linecap="round"/>`;
    for (let k = 1; k < 6; k++) { const yy = (l * k) / 6, xx = x + sw * (yy / l) * 1.4; s += `<ellipse cx="${xx.toFixed(0)}" cy="${yy.toFixed(0)}" rx="26" ry="12" fill="#2f5a2a" transform="rotate(${k % 2 ? 30 : -30} ${xx.toFixed(0)} ${yy.toFixed(0)})"/>`; }
  }
  return s;
};

export function bosqueOscuro(op = {}) {
  return texturizar(bosqueOscuroT(op), {
    fondo: (luz, t) => rayos(700, -200, { n: 6, ang: 14, largo: 1800, ancho: 170, sep: 340, color: '#d8e8f0', op: 0.3, t })
      + niebla(1180, 320, { op: 0.45, t, vel: 30 }) + niebla(700, 260, { op: 0.25, t, vel: -15 }),
    medio: (luz, t) => tronco(2500, 1330) + roca(700, 1335, 120) + roca(3100, 1340, 90)
      + [250, 1050, 2250, 2900].map((x, i) => helecho(x, 1335, 0.8 + (i % 2) * 0.3)).join('')
      + salpicaduras({ x: -200, y: 1380, w: 3800, h: 420 }, t, { n: 70 })
      + niebla(1330, 220, { op: 0.35, t, vel: -20 }),
    frente: (luz, t) => lianas(t) + helecho(150, 2000, 1.6) + helecho(3200, 2010, 1.4),
  });
}
