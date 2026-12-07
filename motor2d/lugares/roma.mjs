// LUGARES de la historia de Teutoburgo.
//   palacio       → pasillo del palacio de Augusto con la gran puerta de madera
//   mapaGermania  → mapa: Imperio romano, río Rin y Germania; 3 legiones que cruzan
//   camino        → camino de tierra junto al bosque, cielo gris (por donde marchan las legiones)
import { T, azarFijo, clamp, suave, lerp } from '../util.mjs';

const ANCHO = 3400, ALTO = 1920;

// ======================= PALACIO =======================
function columna(x, ancho, y0, y1) {
  let s = `<g stroke="${T}" stroke-width="8" stroke-linejoin="round">
    <rect x="${x - ancho / 2}" y="${y0 + 60}" width="${ancho}" height="${y1 - y0 - 120}" fill="#e9e2d4"/>
    <rect x="${x - ancho / 2 - 30}" y="${y0}" width="${ancho + 60}" height="70" rx="8" fill="#ddd3bf"/>
    <rect x="${x - ancho / 2 - 30}" y="${y1 - 70}" width="${ancho + 60}" height="70" rx="8" fill="#ddd3bf"/></g>`;
  for (let k = 1; k < 5; k++) s += `<line x1="${x - ancho / 2 + k * ancho / 5}" y1="${y0 + 80}" x2="${x - ancho / 2 + k * ancho / 5}" y2="${y1 - 80}" stroke="#c9bfa8" stroke-width="6"/>`;
  s += `<rect x="${x + ancho * 0.18}" y="${y0 + 74}" width="${ancho * 0.3}" height="${y1 - y0 - 148}" fill="#5a4a3a" opacity=".28"/>`;
  return s;
}

function palacioFondo(luz, t) {
  let s = `<rect x="-200" y="-100" width="${ANCHO + 400}" height="1700" fill="#7a2a28"/>
    <rect x="-200" y="-100" width="${ANCHO + 400}" height="260" fill="#5a1d1c" stroke="${T}" stroke-width="8"/>`;
  // papel tapiz: rombos y florecitas en un rojo apenas más oscuro (textura, como en el canal)
  let tap = '';
  for (let y = 200; y < 1500; y += 120) for (let x = -200 + ((y / 120) % 2) * 60; x < ANCHO + 200; x += 120)
    tap += `M${x} ${y - 34} L${x + 22} ${y} L${x} ${y + 34} L${x - 22} ${y} Z `;
  s += `<path d="${tap}" fill="#6c2422" opacity=".9"/>`;
  s += `<defs><linearGradient id="paredSombra" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#000" stop-opacity=".45"/><stop offset=".55" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".25"/></linearGradient></defs>
    <rect x="-200" y="160" width="${ANCHO + 400}" height="1340" fill="url(#paredSombra)"/>`;
  // greca (dibujo romano) en el friso
  for (let x = -200; x < ANCHO + 200; x += 80)
    s += `<path d="M${x} 130 L${x} 90 L${x + 50} 90 L${x + 50} 120 L${x + 25} 120 L${x + 25} 105" fill="none" stroke="#c9973a" stroke-width="7"/>`;
  // estandartes SPQR
  for (const x of [600, 1450, 2950]) {
    s += `<g stroke="${T}" stroke-width="7" stroke-linejoin="round">
      <line x1="${x - 130}" y1="300" x2="${x + 130}" y2="300" stroke-width="10"/>
      <path d="M${x - 110} 300 L${x + 110} 300 L${x + 110} 820 L${x} 760 L${x - 110} 820 Z" fill="#6a2a7a"/>
      <circle cx="${x}" cy="440" r="60" fill="#c9973a"/>
      <path d="M${x - 30} 440 Q${x} 400 ${x + 30} 440 Q${x} 470 ${x - 30} 440 Z" fill="#f2c14e" stroke-width="5"/></g>
      <text x="${x}" y="620" text-anchor="middle" font-family="Georgia, serif" font-weight="700" font-size="70" fill="#f2c14e" stroke="${T}" stroke-width="3">SPQR</text>`;
  }
  // columnas
  for (const x of [200, 1050, 1900, 2600, 3300]) s += columna(x, 170, 160, 1500);
  return s;
}

function palacioMedio(luz, t) {
  let s = '';
  // suelo de mosaico
  s += `<rect x="-200" y="1480" width="${ANCHO + 400}" height="600" fill="#e8d9b8" stroke="${T}" stroke-width="8"/>`;
  for (let f = 0; f < 6; f++)
    for (let c = -2; c < 40; c++)
      if ((f + c) % 2 === 0) s += `<rect x="${c * 90 + (f % 2) * 45}" y="${1500 + f * 70}" width="90" height="70" fill="#c77d4a" opacity=".55"/>`;
  s += `<rect x="-200" y="1480" width="${ANCHO + 400}" height="30" fill="#b8892f" stroke="${T}" stroke-width="6"/>`;
  // la gran puerta (doble hoja de madera con clavos de bronce)
  const px = 2050, pw = 520, py = 640, ph = 840;
  s += `<g stroke="${T}" stroke-width="10" stroke-linejoin="round">
    <path d="M${px - 70} ${py + ph} L${px - 70} ${py - 40} Q${px + pw / 2} ${py - 220} ${px + pw + 70} ${py - 40} L${px + pw + 70} ${py + ph} Z" fill="#cfc4ad"/>
    <rect x="${px}" y="${py}" width="${pw / 2}" height="${ph}" fill="#6b3f22"/>
    <rect x="${px + pw / 2}" y="${py}" width="${pw / 2}" height="${ph}" fill="#5e371d"/></g>`;
  let vetas = '';
  for (let k = 0; k < 8; k++) { const vx = px + 30 + k * 64; vetas += `M${vx} ${py + 20} Q${vx + 14} ${py + ph / 2} ${vx - 6} ${py + ph - 20} `; }
  s += `<path d="${vetas}" fill="none" stroke="#3e2412" stroke-width="5" opacity=".5"/>
    <rect x="${px + pw / 2}" y="${py}" width="${pw / 2}" height="${ph}" fill="#000" opacity=".18"/>`;
  for (let f = 0; f < 7; f++) for (let c = 0; c < 4; c++) for (const h of [0, 1])
    s += `<circle cx="${px + h * pw / 2 + 40 + c * 60}" cy="${py + 70 + f * 115}" r="11" fill="#c9973a" stroke="${T}" stroke-width="4"/>`;
  s += `<g stroke="${T}" stroke-width="8" fill="none"><circle cx="${px + pw / 2 - 60}" cy="${py + 470}" r="38" stroke="#c9973a" stroke-width="12"/><circle cx="${px + pw / 2 + 60}" cy="${py + 470}" r="38" stroke="#c9973a" stroke-width="12"/></g>`;
  // busto en pedestal
  s += `<g stroke="${T}" stroke-width="8" stroke-linejoin="round">
    <rect x="760" y="1080" width="220" height="420" fill="#ddd3bf"/><rect x="730" y="1050" width="280" height="50" rx="8" fill="#e9e2d4"/>
    <path d="M770 1050 Q870 900 970 1050 Z" fill="#f2eee6"/><circle cx="870" cy="880" r="90" fill="#f2eee6"/>
    <path d="M820 880 q12 -8 24 0 M896 880 q12 -8 24 0" fill="none" stroke-width="6"/></g>`;
  // candelabro con llama
  const ll = 1 + 0.12 * Math.sin(t * 13) + 0.06 * Math.sin(t * 31);
  s += `<g stroke="${T}" stroke-width="9" stroke-linejoin="round" stroke-linecap="round">
    <line x1="1450" y1="1020" x2="1450" y2="1480"/><path d="M1380 1480 L1450 1420 L1520 1480"/>
    <path d="M1380 1020 Q1450 1070 1520 1020 L1500 990 L1400 990 Z" fill="#c9973a"/>
    <path transform="translate(1450 990) scale(${ll})" d="M0 -110 Q-50 -50 0 0 Q50 -50 0 -110 Z" fill="#ffb13a" stroke-width="7"/>
    <path transform="translate(1450 990) scale(${ll * 0.6})" d="M0 -100 Q-30 -50 0 0 Q30 -50 0 -100 Z" fill="#fff1a0" stroke="none"/></g>`;
  return s;
}

function palacioFrente(luz, t) {
  return `<g stroke="${T}" stroke-width="12" stroke-linejoin="round">
    <path d="M-200 -100 L380 -100 Q300 600 120 1000 Q40 1150 -200 1200 Z" fill="#8a1f1a"/>
    <path d="M40 -100 Q30 500 -60 900" fill="none" stroke="#6a1612" stroke-width="10"/>
    <path d="M200 -100 Q160 400 60 820" fill="none" stroke="#6a1612" stroke-width="10"/></g>
    ${columna(3420, 260, -100, 2100)}`;
}

const palacioBase = {
  nombre: 'palacio', ancho: ANCHO, alto: ALTO, suelo: 1490,
  capas: [
    { nombre: 'fondo', p: 0.85, dibujar: palacioFondo },
    { nombre: 'medio', p: 1, dibujar: palacioMedio },
    { nombre: 'personajes', p: 1 },
    { nombre: 'frente', p: 1.3, dibujar: palacioFrente },
  ],
  marcas: {
    todo: { x: 1800, y: 1000, capa: 'medio' },
    puerta: { x: 2310, y: 1060, capa: 'medio' },
    aldaba: { x: 2250, y: 1110, capa: 'medio' },
    busto: { x: 870, y: 950, capa: 'medio' },
    llama: { x: 1450, y: 930, capa: 'medio' },
    estandarte: { x: 1450, y: 560, capa: 'fondo' },
  },
  brillos: [{ x: 1450, y: 930, r: 420, capa: 'medio' }],
};

// ======================= MAPA =======================
const pts = (a) => a.map((p) => p.join(',')).join(' ');

function mapaDibujo(op) {
  return (luz, t) => {
    let s = `<rect x="-200" y="-100" width="${ANCHO + 400}" height="${ALTO + 200}" fill="#7fb2d8"/>`;
    // olas
    for (let i = 0; i < 40; i++) {
      const az = azarFijo(i + 3); const x = az() * ANCHO, y = az() * ALTO;
      s += `<path d="M${x} ${y} q20 -14 40 0 q20 -14 40 0" fill="none" stroke="#a9cde8" stroke-width="6" stroke-linecap="round"/>`;
    }
    // tierra (Europa muy simplificada)
    const tierra = [[-200, 420], [300, 380], [700, 520], [900, 300], [1200, 260], [1500, 340], [1800, 200], [2300, 160], [2900, 120], [3600, 100], [3600, 1500], [3000, 1420], [2700, 1380], [2560, 1440], [2620, 1560], [2780, 1700], [2900, 1820], [2780, 1960], [2600, 1860], [2420, 1700], [2200, 1560], [2060, 1440], [1700, 1500], [1300, 1440], [900, 1520], [500, 1460], [200, 1600], [-200, 1640]];
    s += `<polygon points="${pts(tierra)}" fill="#e8d6a8" stroke="${T}" stroke-width="10" stroke-linejoin="round"/>`;
    // Imperio romano (Galia + Italia) en rojo suave
    const imperio = [[-200, 440], [300, 400], [700, 540], [900, 330], [1200, 290], [1500, 360], [1640, 420], [1560, 700], [1620, 980], [1720, 1180], [2000, 1260], [2400, 1250], [2700, 1300], [2700, 1380], [2560, 1440], [2620, 1560], [2780, 1700], [2900, 1820], [2780, 1960], [2600, 1860], [2420, 1700], [2200, 1560], [2060, 1440], [1700, 1500], [1300, 1440], [900, 1520], [500, 1460], [200, 1600], [-200, 1640]];
    s += `<polygon points="${pts(imperio)}" fill="#e3998a" opacity=".85" stroke="#9e3b30" stroke-width="8" stroke-linejoin="round" stroke-dasharray="26 14"/>`;
    // Germania verde con árboles
    const germ = [[1640, 420], [1800, 220], [2300, 180], [2900, 140], [3600, 120], [3600, 1220], [2700, 1300], [2400, 1250], [2000, 1260], [1720, 1180], [1620, 980], [1560, 700]];
    s += `<polygon points="${pts(germ)}" fill="#8fbf6a" stroke="none"/>`;
    const az = azarFijo(42);
    for (let i = 0; i < 46; i++) {
      const x = 1800 + az() * 1500, y = 330 + az() * 820;
      if (x < 1750 + (y - 400) * 0.1) continue;
      s += `<g stroke="${T}" stroke-width="5" stroke-linejoin="round"><rect x="${x - 6}" y="${y}" width="12" height="26" fill="#6b4a2b"/><path d="M${x - 34} ${y + 4} L${x} ${y - 70} L${x + 34} ${y + 4} Z" fill="#3f7f3a"/></g>`;
    }
    // Alpes
    for (let i = 0; i < 8; i++) {
      const x = 1900 + i * 110, y = 1330 + (i % 2) * 20;
      s += `<path d="M${x - 70} ${y + 40} L${x} ${y - 70} L${x + 70} ${y + 40} Z" fill="#b8b2a6" stroke="${T}" stroke-width="6" stroke-linejoin="round"/><path d="M${x - 22} ${y - 34} L${x} ${y - 70} L${x + 22} ${y - 34} Z" fill="#fff"/>`;
    }
    // río Rin
    s += `<path d="M1660 300 Q1560 560 1640 760 Q1720 960 1650 1180" fill="none" stroke="#3d7fbf" stroke-width="22" stroke-linecap="round"/>
      <path d="M1660 300 Q1560 560 1640 760 Q1720 960 1650 1180" fill="none" stroke="#7fb2d8" stroke-width="10" stroke-linecap="round"/>`;
    // nombres
    const rotulo = (x, y, txt, tam, color = '#3a2a22') => `<text x="${x}" y="${y}" text-anchor="middle" font-family="Georgia, serif" font-weight="700" font-size="${tam}" fill="${color}" stroke="#fff6e0" stroke-width="${tam * 0.12}" paint-order="stroke">${txt}</text>`;
    s += rotulo(2550, 820, 'GERMANIA', 120, '#24451f') + rotulo(800, 1000, 'IMPERIO', 100, '#7a2a20') + rotulo(800, 1110, 'ROMANO', 100, '#7a2a20') + rotulo(1520, 640, 'RIN', 70, '#24508a');
    // Roma
    s += `<circle cx="2420" cy="1640" r="22" fill="#e0453a" stroke="${T}" stroke-width="7"/>` + rotulo(2420, 1590, 'ROMA', 64, '#7a2a20');
    // la marcha de las 3 legiones (flecha que crece + 3 escudos)
    const [a, b] = op.marcha ?? [0, 1];
    const u = suave(clamp((t - a) / (b - a), 0, 1));
    const x0 = 1300, y0 = 900, x1 = 2300, y1 = 760;
    const xf = lerp(x0, x1, u), yf = lerp(y0, y1, u);
    if (t >= a - 0.05) {
      s += `<line x1="${x0}" y1="${y0}" x2="${xf}" y2="${yf}" stroke="#c0392b" stroke-width="20" stroke-dasharray="40 26" stroke-linecap="round"/>`;
      const nums = ['XVII', 'XVIII', 'XIX'];
      nums.forEach((nm, i) => {
        const aparece = clamp((t - a - i * 0.15) / 0.2, 0, 1);
        const sx = xf - 60 - i * 150, sy = yf + (i - 1) * 70;
        s += `<g transform="translate(${sx} ${sy}) scale(${0.3 + 0.7 * aparece})">
          <rect x="-56" y="-76" width="112" height="152" rx="16" fill="#b8302c" stroke="${T}" stroke-width="8"/>
          <rect x="-44" y="-64" width="88" height="128" rx="10" fill="none" stroke="#f2c14e" stroke-width="5"/>
          <text x="0" y="16" text-anchor="middle" font-family="Georgia, serif" font-weight="700" font-size="${nm.length > 4 ? 34 : 40}" fill="#fff6e0">${nm}</text></g>`;
      });
    }
    // el desvío: la flecha dobla hacia el bosque
    if (op.desvio && t >= op.desvio[0] - 0.05) {
      const [c, d] = op.desvio;
      const v = suave(clamp((t - c) / (d - c), 0, 1));
      const q = (k) => { const m = 1 - k; return [m * m * 2300 + 2 * m * k * 2560 + k * k * 2800, m * m * 760 + 2 * m * k * 780 + k * k * 420]; };
      const puntos = []; for (let k = 0; k <= 20; k++) puntos.push(q((k / 20) * v));
      s += `<circle cx="2820" cy="400" r="${170 * Math.min(1, v * 1.5)}" fill="#1f3a22" opacity=".75" stroke="${T}" stroke-width="8"/>
        <polyline points="${pts(puntos)}" fill="none" stroke="#c0392b" stroke-width="20" stroke-dasharray="40 26" stroke-linecap="round"/>`;
      const [ux, uy] = puntos[puntos.length - 1];
      s += `<circle cx="${ux}" cy="${uy}" r="26" fill="#c0392b" stroke="${T}" stroke-width="7"/>`;
      if (v > 0.6) s += `<text x="2820" y="250" text-anchor="middle" font-family="Georgia, serif" font-weight="700" font-size="80" fill="#24451f" stroke="#fff6e0" stroke-width="10" paint-order="stroke" opacity="${clamp((v - 0.6) / 0.3, 0, 1)}">BOSQUE</text>`;
    }
    return s;
  };
}

export function mapaGermania(op = {}) {
  return texturizar(texturizar({
    nombre: 'mapa', ancho: ANCHO, alto: ALTO, suelo: ALTO,
    capas: [{ nombre: 'medio', p: 1, dibujar: mapaDibujo(op) }, { nombre: 'personajes', p: 1 }],
    marcas: {
      todo: { x: 1700, y: 960, capa: 'medio' },
      germania: { x: 2500, y: 800, capa: 'medio' },
      rin: { x: 1640, y: 760, capa: 'medio' },
      ruta: { x: 1850, y: 830, capa: 'medio' },
      roma: { x: 2420, y: 1640, capa: 'medio' },
      imperio: { x: 900, y: 1050, capa: 'medio' },
      desvio: { x: 2600, y: 600, capa: 'medio' },
    },
  }, MAPA_TEXTURA), MAPA_DETALLE);
}

// ======================= CAMINO JUNTO AL BOSQUE =======================
function arbol(x, y, h, c1 = '#2f5f34', c2 = '#3f7f3a') {
  return `<g stroke="${T}" stroke-width="8" stroke-linejoin="round">
    <rect x="${x - h * 0.06}" y="${y - h * 0.35}" width="${h * 0.12}" height="${h * 0.35}" fill="#5a3a22"/>
    <path d="M${x - h * 0.32} ${y - h * 0.3} L${x} ${y - h} L${x + h * 0.32} ${y - h * 0.3} Z" fill="${c1}"/>
    <path d="M${x - h * 0.26} ${y - h * 0.52} L${x} ${y - h * 1.08} L${x + h * 0.26} ${y - h * 0.52} Z" fill="${c2}"/></g>
    <path d="M${x} ${y - h} L${x + h * 0.32} ${y - h * 0.3} L${x + h * 0.04} ${y - h * 0.32} Z M${x} ${y - h * 1.08} L${x + h * 0.26} ${y - h * 0.52} L${x + h * 0.04} ${y - h * 0.54} Z" fill="#000" opacity=".2"/>
    <path d="M${x - 6} ${y - h * 0.95} L${x - h * 0.2} ${y - h * 0.5} M${x - h * 0.15} ${y - h * 0.45} l${h * 0.06} ${-h * 0.03}" stroke="#fff" stroke-width="6" opacity=".12" stroke-linecap="round"/>`;
}

function caminoFondo(luz, t) {
  let s = `<defs><linearGradient id="cieloGris" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8d9aa8"/><stop offset="1" stroke-color="#c9cfd3" stop-color="#c9cfd3"/></linearGradient></defs>
    <rect x="-300" y="-100" width="${ANCHO + 600}" height="1500" fill="url(#cieloGris)"/>`;
  const az = azarFijo(77);
  for (let i = 0; i < 9; i++) {
    const x = -200 + i * 450 + az() * 100, y = 160 + az() * 260;
    s += `<ellipse cx="${x}" cy="${y}" rx="${260 + az() * 120}" ry="${60 + az() * 30}" fill="#a7b1ba" opacity=".8"/>`;
  }
  // bosque lejano
  for (let x = -300; x < ANCHO + 300; x += 120) s += arbol(x, 1200 + (x % 240 ? 20 : 0), 520 + ((x * 13) % 160), '#3e5f4a', '#4a7056');
  return s;
}

function caminoMedio(luz, t) {
  let s = `<rect x="-200" y="1150" width="${ANCHO + 400}" height="900" fill="#6f8f4a" stroke="${T}" stroke-width="8"/>
    <path d="M-200 1330 L${ANCHO + 200} 1330 L${ANCHO + 200} 1760 L-200 1760 Z" fill="#9a7a52" stroke="${T}" stroke-width="8"/>`;
  const az = azarFijo(5);
  for (let i = 0; i < 60; i++) s += `<ellipse cx="${az() * ANCHO}" cy="${1360 + az() * 380}" rx="${18 + az() * 20}" ry="8" fill="#7d6040"/>`;
  for (let x = -100; x < ANCHO + 200; x += 340) s += arbol(x + (x % 3) * 30, 1250, 820);
  return s;
}

function caminoFrente(luz, t) {
  let s = '';
  const tronco = (x, w) => `<rect x="${x}" y="-200" width="${w}" height="2400" fill="#4a3020" stroke="${T}" stroke-width="12"/>
    <path d="M${x + w * 0.3} -200 L${x + w * 0.3} 2200 M${x + w * 0.7} 200 L${x + w * 0.7} 1800" stroke="#3a2416" stroke-width="10"/>`;
  s += tronco(-180, 260) + tronco(3350, 300);
  const helecho = (x, y, k) => {
    let h = '';
    for (let i = 0; i < 5; i++) h += `<path d="M${x} ${y} Q${x + (i - 2) * 70} ${y - 180} ${x + (i - 2) * 140} ${y - 220 + Math.abs(i - 2) * 50}" fill="none" stroke="#2f6f34" stroke-width="${26 - k}" stroke-linecap="round"/>`;
    return h;
  };
  s += helecho(250, 2000, 0) + helecho(3000, 2010, 4);
  return s;
}

const caminoBase = {
  nombre: 'camino', ancho: ANCHO, alto: ALTO, suelo: 1560,
  capas: [
    { nombre: 'fondo', p: 0.6, dibujar: caminoFondo },
    { nombre: 'medio', p: 1, dibujar: caminoMedio },
    { nombre: 'personajes', p: 1 },
    { nombre: 'frente', p: 1.35, dibujar: caminoFrente },
  ],
  marcas: {
    todo: { x: 1700, y: 1050, capa: 'medio' },
    columna: { x: 1700, y: 1250, capa: 'medio' },
    bosque: { x: 2000, y: 760, capa: 'fondo' },
  },
};

// ---- textura y detalle (pintado) ----
import { texturizar, manchas, trazos, vetas, hierba, piedras, hojas, niebla, rayos, resplandor, humo, pajaros, polvo } from '../textura.mjs';

const palacioT = texturizar(palacioBase, {
  fondo: () => [625, 1475, 2250, 2950].map((x) => `<g stroke="${T}" stroke-width="6"><rect x="${x - 230}" y="900" width="460" height="480" rx="10" fill="#6a2220"/>
      <rect x="${x - 200}" y="930" width="400" height="420" rx="6" fill="none" stroke="#c9973a" stroke-width="7"/>
      <path d="M${x - 200} 1140 L${x + 200} 1140" stroke="#c9973a" stroke-width="4" opacity=".6"/></g>`).join('')
    + [1475, 2950].map((x) => `<g stroke="${T}" stroke-width="7" stroke-linejoin="round"><path d="M${x - 30} 860 L${x + 30} 860 L${x + 18} 900 L${x - 18} 900 Z" fill="#c9973a"/>
      <path d="M${x} 860 Q${x - 26} 820 ${x} 790 Q${x + 26} 820 ${x} 860 Z" fill="#ffb13a"/></g>`).join('')
    + manchas({ x: -200, y: 160, w: ANCHO + 400, h: 1340 }, { n: 70, op: 0.36, tam: 260, semilla: 21 })
    + trazos({ x: -200, y: 180, w: ANCHO + 400, h: 1300 }, { n: 300, op: 0.13, largo: 80, ang: -86, ancho: 10, color: '#2a0806', semilla: 22 })
    + [200, 1050, 1900, 2600, 3300].map((x, i) => vetas({ x: x - 80, y: 240, w: 160, h: 1180 }, { n: 7, op: 0.54, color: '#9a8a78', vertical: true, semilla: 30 + i })
      + manchas({ x: x - 85, y: 240, w: 170, h: 1180 }, { n: 8, op: 0.32, tam: 90, semilla: 40 + i })).join(''),
  medio: () => manchas({ x: -200, y: 1480, w: ANCHO + 400, h: 520 }, { n: 50, op: 0.2, tam: 200, semilla: 23 })
    + trazos({ x: -200, y: 1500, w: ANCHO + 400, h: 420 }, { n: 160, op: 0.22, largo: 90, ang: 2, ancho: 6, color: '#5a3018', semilla: 24 })
    + `<path d="M300 1560 l60 40 l-20 50 M1300 1700 l80 -30 l40 60 M2700 1620 l-50 60 l30 40" fill="none" stroke="${T}" stroke-width="4" opacity=".4"/>`
    + manchas({ x: 740, y: 1060, w: 280, h: 440 }, { n: 10, op: 0.36, tam: 80, semilla: 25 }),
  frente: () => trazos({ x: -200, y: -100, w: 560, h: 1300 }, { n: 60, op: 0.32, largo: 160, ang: 100, ancho: 12, color: '#3a0806', semilla: 26 }),
});

const MAPA_TEXTURA = {
  medio: () => trazos({ x: -200, y: -100, w: ANCHO + 400, h: ALTO + 200 }, { n: 260, op: 0.18, largo: 60, ang: 0, ancho: 5, color: '#2a5a88', semilla: 51 })
    + manchas({ x: -200, y: -100, w: ANCHO + 400, h: ALTO + 200 }, { n: 90, op: 0.32, tam: 280, semilla: 52, claras: 0.35 })
    + trazos({ x: 1700, y: 250, w: 1700, h: 1000 }, { n: 220, op: 0.22, largo: 40, ang: -60, ancho: 5, color: '#24451f', semilla: 53 })
    + trazos({ x: -200, y: 450, w: 1800, h: 1100 }, { n: 160, op: 0.18, largo: 40, ang: -60, ancho: 5, color: '#7a2a20', semilla: 54 })
    // manchas de café / papel viejo
    + [[600, 300, 120], [2900, 1600, 160], [1300, 1750, 90]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="none" stroke="#7a5a2a" stroke-width="10" opacity=".18"/><circle cx="${x}" cy="${y}" r="${r * 0.9}" fill="#a8742a" opacity=".07"/>`).join(''),
};

export const camino = texturizar(caminoBase, {
  fondo: () => manchas({ x: -300, y: -100, w: ANCHO + 600, h: 700 }, { n: 40, op: 0.45, tam: 300, semilla: 61, claras: 0.7 })
    + niebla(1080, 260, { op: 0.6 }),
  medio: () => trazos({ x: -200, y: 1160, w: ANCHO + 400, h: 170 }, { n: 200, op: 0.36, largo: 40, ang: -80, ancho: 6, color: '#2f4a20', semilla: 62 })
    + hierba(-200, ANCHO + 200, 1335, { semilla: 63, alto: 46 })
    + trazos({ x: -200, y: 1340, w: ANCHO + 400, h: 410 }, { n: 120, op: 0.32, largo: 140, ang: 0, ancho: 8, color: '#5a3a20', semilla: 64, varia: 6 })
    + piedras({ x: -200, y: 1360, w: ANCHO + 400, h: 380 }, { n: 28, semilla: 65 })
    + hierba(-200, ANCHO + 200, 1775, { semilla: 66, alto: 60 })
    + trazos({ x: -200, y: 1770, w: ANCHO + 400, h: 250 }, { n: 200, op: 0.36, largo: 40, ang: -80, ancho: 6, color: '#2f4a20', semilla: 67 }),
  frente: () => vetas({ x: -180, y: -200, w: 260, h: 2400 }, { n: 8, op: 0.6, color: '#1a0e06', vertical: true, semilla: 68 })
    + vetas({ x: 3350, y: -200, w: 300, h: 2400 }, { n: 8, op: 0.6, color: '#1a0e06', vertical: true, semilla: 69 }),
});

// ---- más detalle: objetos, luz y vida ----
const lamparaColgante = (x, t) => {
  const g = Math.sin(t * 1.1 + x) * 3;
  return `<g transform="rotate(${g.toFixed(2)} ${x} 160)" stroke="${T}" stroke-width="6" stroke-linejoin="round">
    <path d="M${x} 160 L${x} 560" stroke="#8a6420" stroke-width="6" stroke-dasharray="14 8"/>
    <path d="M${x - 70} 560 Q${x} 640 ${x + 70} 560 Z" fill="#c9973a"/><path d="M${x - 80} 560 L${x + 80} 560" stroke-width="8"/>
    <path d="M${x} 560 Q${x - 18} 528 ${x} 504 Q${x + 18} 528 ${x} 560 Z" fill="#ffb13a"/></g>`;
};
const urnaLaurel = (x, y) => {
  let hojasL = '';
  for (let k = 0; k < 16; k++) { const a = (k / 16) * Math.PI * 2; hojasL += `<ellipse cx="${(x + Math.cos(a) * 70).toFixed(0)}" cy="${(y - 300 + Math.sin(a) * 80).toFixed(0)}" rx="34" ry="15" fill="${k % 2 ? '#4f8a3a' : '#6aa84f'}" transform="rotate(${(a * 57).toFixed(0)} ${(x + Math.cos(a) * 70).toFixed(0)} ${(y - 300 + Math.sin(a) * 80).toFixed(0)})"/>`; }
  return `<g stroke="${T}" stroke-width="6" stroke-linejoin="round">
    <circle cx="${x}" cy="${y - 300}" r="95" fill="#3f6a2e"/>${hojasL}
    <path d="M${x - 70} ${y - 200} Q${x - 100} ${y - 90} ${x - 40} ${y} L${x + 40} ${y} Q${x + 100} ${y - 90} ${x + 70} ${y - 200} Z" fill="#b8683a"/>
    <path d="M${x - 80} ${y - 200} L${x + 80} ${y - 200}" stroke-width="12"/>
    <path d="M${x - 60} ${y - 130} Q${x} ${y - 100} ${x + 60} ${y - 130}" fill="none" stroke="#f2c14e" stroke-width="6"/>
    <path d="M${x + 30} ${y - 190} Q${x + 70} ${y - 100} ${x + 30} ${y - 10}" fill="none" stroke="#000" stroke-width="18" opacity=".15"/></g>`;
};
const mesaVino = (x, y) => `<g stroke="${T}" stroke-width="7" stroke-linejoin="round">
    <rect x="${x - 130}" y="${y - 210}" width="260" height="26" rx="8" fill="#7a4a26"/>
    <path d="M${x - 100} ${y - 184} L${x - 120} ${y} M${x + 100} ${y - 184} L${x + 120} ${y} M${x} ${y - 184} L${x} ${y}" stroke-width="14"/>
    <path d="M${x - 70} ${y - 210} Q${x - 110} ${y - 270} ${x - 70} ${y - 320} L${x - 60} ${y - 350} L${x - 30} ${y - 350} L${x - 20} ${y - 320} Q${x + 20} ${y - 270} ${x - 20} ${y - 210} Z" fill="#b8683a"/>
    <path d="M${x + 20} ${y - 210} L${x + 30} ${y - 260} L${x + 70} ${y - 260} L${x + 80} ${y - 210} Z" fill="#c9973a"/>
    <rect x="${x + 70}" y="${y - 236}" width="70" height="26" rx="12" fill="#f1dfb0"/></g>`;
const escudoPanel = (x) => `<g stroke="${T}" stroke-width="7" stroke-linejoin="round">
    <path d="M${x - 170} 1300 L${x + 170} 980 M${x + 170} 1300 L${x - 170} 980" stroke="#8a5a2a" stroke-width="16"/>
    <path d="M${x + 170} 980 l-10 -50 l30 30 Z M${x - 170} 980 l10 -50 l-30 30 Z" fill="#c8ccd2"/>
    <circle cx="${x}" cy="1140" r="120" fill="#c9973a"/><circle cx="${x}" cy="1140" r="90" fill="none" stroke="#8a6420" stroke-width="8"/>
    <circle cx="${x}" cy="1140" r="34" fill="#e0b040"/><path d="M${x - 60} 1080 Q${x - 90} 1140 ${x - 60} 1200" fill="none" stroke="#fff" stroke-width="8" opacity=".35"/></g>`;
const fresco = (x) => `<g stroke="${T}" stroke-width="5" stroke-linejoin="round">
    <rect x="${x - 200}" y="930" width="400" height="420" fill="#d9c49a"/>
    <path d="M${x - 200} 1200 Q${x - 80} 1100 ${x + 20} 1180 Q${x + 120} 1090 ${x + 200} 1160 L${x + 200} 1350 L${x - 200} 1350 Z" fill="#8aa86a"/>
    <path d="M${x - 200} 1290 Q${x} 1250 ${x + 200} 1300 L${x + 200} 1350 L${x - 200} 1350 Z" fill="#6a8a8a"/>
    <path d="M${x + 60} 1180 L${x + 60} 1060" stroke-width="10"/><circle cx="${x + 60}" cy="1050" r="50" fill="#5a8a3a"/>
    <circle cx="${x - 110}" cy="1010" r="34" fill="#f2c14e"/>
    <path d="M${x - 140} 1240 l20 -60 l20 60 Z" fill="#e6dcc8"/></g>`;
const alfombra = () => `<g stroke="${T}" stroke-width="8" stroke-linejoin="round">
    <path d="M2120 1490 L2500 1490 L2760 2100 L1860 2100 Z" fill="#8a1f1a"/>
    <path d="M2160 1500 L2460 1500 L2690 2100 L1930 2100 Z" fill="none" stroke="#c9973a" stroke-width="10"/>
    <path d="M2310 1560 l40 40 l-40 40 l-40 -40 Z M2310 1760 l60 60 l-60 60 l-60 -60 Z" fill="#c9973a" stroke-width="5"/></g>`;

export const palacio = {
  ...texturizar(palacioT, {
    fondo: (luz, t) => rayos(-200, -150, { n: 4, ang: 32, largo: 2000, ancho: 190, sep: 330, op: 0.1, t })
      + lamparaColgante(625, t) + lamparaColgante(2250, t)
      + escudoPanel(2950) + fresco(625)
      + resplandor(625, 530, 260, { color: '#ffb050', op: 0.35, t }) + resplandor(2250, 530, 260, { color: '#ffb050', op: 0.35, t })
      + [1475, 2950].map((x) => resplandor(x, 820, 200, { color: '#ffb050', op: 0.45, t })).join(''),
    medio: (luz, t) => alfombra()
      + `<g fill="#fff" opacity=".07"><ellipse cx="870" cy="1560" rx="160" ry="20"/><ellipse cx="1450" cy="1560" rx="120" ry="16"/><ellipse cx="2310" cy="1560" rx="300" ry="24"/></g>`
      + urnaLaurel(1700, 1500) + urnaLaurel(2800, 1500) + mesaVino(1150, 1500)
      + resplandor(1450, 930, 300, { color: '#ffb050', op: 0.4, t }),
    frente: () => `<g stroke="${T}" stroke-width="12" stroke-linejoin="round">
      <path d="M2980 2100 Q2900 1900 2990 1760 L3010 1700 L3150 1700 L3170 1760 Q3260 1900 3180 2100 Z" fill="#b8683a"/>
      <path d="M2990 1830 Q3080 1860 3170 1830" fill="none" stroke="#2a2a2a" stroke-width="16"/>
      <circle cx="370" cy="1180" r="34" fill="#c9973a"/><path d="M350 1210 L340 1320 L400 1320 L390 1210 Z" fill="#c9973a"/></g>`,
  }),
};

const MAPA_DETALLE = {
  medio: (luz, t) => {
    // rosa de los vientos
    let s = `<g transform="translate(3150 1720)" stroke="${T}" stroke-width="6" stroke-linejoin="round">
      <circle r="150" fill="#f1dfb0" opacity=".9"/><circle r="120" fill="none" stroke="#8a6a3a" stroke-width="4"/>
      <path d="M0 -170 L30 -30 L0 0 Z M0 170 L-30 30 L0 0 Z M-170 0 L-30 -30 L0 0 Z M170 0 L30 30 L0 0 Z" fill="#7a2a20"/>
      <path d="M0 -170 L-30 -30 L0 0 Z M0 170 L30 30 L0 0 Z M-170 0 L-30 30 L0 0 Z M170 0 L30 -30 L0 0 Z" fill="#e8d6a8"/>
      <text y="-185" text-anchor="middle" font-family="Georgia, serif" font-weight="700" font-size="54" fill="#3a2a22" stroke="none">N</text></g>`;
    // barco romano en el mar del norte
    const bx = 900 + Math.sin(t * 0.8) * 20, by = 200 + Math.sin(t * 1.6) * 6;
    s += `<g transform="translate(${bx.toFixed(0)} ${by.toFixed(0)})" stroke="${T}" stroke-width="6" stroke-linejoin="round">
      <path d="M-120 0 L120 0 Q100 50 -90 50 Z" fill="#7a4a26"/><path d="M0 0 L0 -150" stroke-width="8"/>
      <path d="M-70 -140 Q0 -110 70 -140 L70 -30 Q0 -10 -70 -30 Z" fill="#e8d6a8"/><path d="M-30 -110 L30 -110 M-30 -70 L30 -70" stroke="#c0392b" stroke-width="10"/>
      ${[-80, -40, 0, 40, 80].map((x) => `<path d="M${x} 30 L${x - 20} 80"/>`).join('')}</g>`;
    // monstruo marino (dibujo de mapa antiguo)
    const my = Math.sin(t * 1.3) * 8;
    s += `<g transform="translate(450 ${(1780 + my).toFixed(0)})" stroke="${T}" stroke-width="6" stroke-linejoin="round" opacity=".85">
      <path d="M-160 20 Q-120 -70 -60 0 Q0 -80 60 0 Q100 -60 140 -10 Q170 -50 200 -60 Q190 -10 150 20 Z" fill="#5a8a7a"/>
      <circle cx="170" cy="-38" r="6" fill="${T}"/><path d="M-160 20 L-200 -20 L-190 30 Z" fill="#5a8a7a"/></g>`;
    // fuertes romanos en el Rin y aldeas germanas
    for (const [x, y] of [[1560, 520], [1600, 980]]) s += `<g stroke="${T}" stroke-width="5"><rect x="${x - 34}" y="${y - 34}" width="68" height="68" fill="#c0392b"/><path d="M${x - 34} ${y - 34} l0 -14 l14 0 l0 14 m14 0 l0 -14 l14 0 l0 14 m14 0 l0 -14 l12 0 l0 14" fill="none"/></g>`;
    for (const [x, y] of [[2150, 520], [2900, 700], [2400, 1100], [3200, 420], [2050, 950]]) s += `<g stroke="${T}" stroke-width="5" stroke-linejoin="round"><path d="M${x - 40} ${y} L${x} ${y - 40} L${x + 40} ${y} Z" fill="#a0522d"/><rect x="${x - 30}" y="${y}" width="60" height="36" fill="#d9b88a"/><path d="M${x + 30} ${y + 10} l40 -26 l30 26 l0 26 l-70 0" fill="#c9a06a"/></g>`;
    // colinas
    for (const [x, y] of [[2300, 380], [2650, 560], [3000, 980], [2100, 1150]]) s += `<path d="M${x - 90} ${y} Q${x - 45} ${y - 60} ${x} ${y} Q${x + 45} ${y - 60} ${x + 90} ${y}" fill="none" stroke="#3a5a2a" stroke-width="6"/>`;
    // borde decorado
    s += `<rect x="40" y="40" width="${ANCHO - 80}" height="${ALTO - 80}" fill="none" stroke="#6a4a2a" stroke-width="14"/><rect x="70" y="70" width="${ANCHO - 140}" height="${ALTO - 140}" fill="none" stroke="#6a4a2a" stroke-width="5"/>`;
    return s;
  },
};
