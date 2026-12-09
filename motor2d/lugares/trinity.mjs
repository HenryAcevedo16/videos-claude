// LUGARES del Short de la prueba Trinity (Nuevo México, 1945). Solo la prueba en el desierto: nada de ciudades ni víctimas.
// Lo importante va dentro de una franja de ~900 de ancho alrededor de x = 1700 (el Short es vertical).
//   desierto(op)  → noche con la torre de prueba. op.cielo = [desde, hasta] (el cielo "arde" en una nube de pensamiento),
//                   op.rojo = [desde, hasta] (todo el cielo rojo), op.luz = segundo del destello, op.papeles = segundo
//   guerra(op)    → sala de guerra con mapa grande; op.desde = segundo en que crecen las flechas
//   pueblo        → pueblo secreto: alambrada, casetas, torre de agua y letrero PROHIBIDO PASAR
//   pizarra(op)   → aula con la pizarra de cuentas; op.casi = segundo en que se rodea "CASI imposible"
//   apuestas(op)  → carpa de noche con un tablero: Nuevo México; op.planeta = segundo en que pasa a la Tierra
//   reloj(op)     → búnker con un reloj enorme en 5:29; op.cuenta = [t3, t2, t1]
//   prensa(op)    → el periódico de la mentira; op.entra = segundo en que cae sobre la mesa
//   estudio(op)   → despacho oscuro años después; op.luz = segundo en que se enciende el reflejo
import { T, azarFijo, clamp, suave } from '../util.mjs';
import { texturizar, manchas, trazos, vetas, piedras, niebla, rayos, resplandor, humo, polvo } from '../textura.mjs';

const ANCHO = 3400, ALTO = 1920;
const lugar = (nombre, fondo, medio, frente, marcas, brillos = []) => texturizar({
  nombre, ancho: ANCHO, alto: ALTO, suelo: 1600,
  capas: [{ nombre: 'fondo', p: 0.65, dibujar: fondo }, { nombre: 'medio', p: 1, dibujar: medio }, { nombre: 'personajes', p: 1 }, { nombre: 'frente', p: 1.3, dibujar: frente }],
  marcas: { todo: { x: 1700, y: 1000, capa: 'medio' }, ...marcas }, brillos,
});
const m = (x, y, capa = 'medio') => ({ x, y, capa });
const txt = (x, y, s, tam, color = '#fff', borde = 10, extra = '') => `<text x="${x}" y="${y}" text-anchor="middle" font-family="Arial Black, Arial" font-weight="900" font-size="${tam}" fill="${color}" stroke="${T}" stroke-width="${borde}" paint-order="stroke" ${extra}>${s}</text>`;
const rect = (x, y, w, h, c, rx = 0, g = 8) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${c}" stroke="${T}" stroke-width="${g}"/>`;
const en = (t, d, dur = 0.3) => suave((t - d) / dur);
const R = (v) => Math.round(v);
// línea que "crece": dibuja solo la parte u (0..1) de la curva f(v)
const crece = (f, u, color, ancho) => { const n = Math.max(1, Math.round(40 * u)); let d = ''; for (let i = 0; i <= n; i++) { const [x, y] = f(u * i / n); d += (i ? ' L' : 'M') + R(x) + ' ' + R(y); } return `<path d="${d}" fill="none" stroke="${color}" stroke-width="${ancho}" stroke-linecap="round" stroke-linejoin="round"/>`; };

// ---------- piezas de desierto ----------
const estrellas = (t) => { const r = azarFijo(11); let s = ''; for (let i = 0; i < 170; i++) { const x = r() * 3600 - 100, y = r() * 1150, a = 0.5 + 0.5 * Math.sin(t * 3 + i); s += `<circle cx="${R(x)}" cy="${R(y)}" r="${(1.5 + r() * 3.5).toFixed(1)}" fill="#fff" opacity="${(0.3 + a * 0.6).toFixed(2)}"/>`; } return s; };
const montanas = (color, y, semilla) => { const r = azarFijo(semilla); let d = `M-200 ${y}`; for (let x = -200; x <= 3600; x += 260) d += ` L${x + 130} ${R(y - 120 - r() * 220)} L${x + 260} ${R(y - r() * 60)}`; return `<path d="${d} L3600 1920 L-200 1920 Z" fill="${color}" stroke="${T}" stroke-width="6" stroke-linejoin="round"/>`; };
const cacto = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})" fill="#2f6a44" stroke="${T}" stroke-width="8" stroke-linejoin="round">
  <path d="M-28 0 V-250 Q-28 -285 0 -285 Q28 -285 28 -250 V0 Z"/><path d="M-28 -90 H-70 Q-100 -90 -100 -125 V-185 Q-100 -208 -80 -208 Q-60 -208 -60 -185 V-135 H-28"/><path d="M28 -130 H66 Q96 -130 96 -165 V-225 Q96 -246 76 -246 Q58 -246 58 -225 V-175 H28"/>
  <path d="M-8 -260 V-20 M10 -240 V-30" fill="none" stroke-width="4" opacity=".5"/></g>`;
const torre = (x, y) => `<g stroke="${T}" stroke-width="9" fill="none">
  <path d="M${x - 130} ${y} L${x - 42} ${y - 560} M${x + 130} ${y} L${x + 42} ${y - 560}"/>
  ${[0, 1, 2, 3].map((i) => { const a = y - i * 140, b = a - 140, wa = 130 - i * 22, wb = wa - 22; return `<path d="M${x - wa} ${a} L${x + wb} ${b} M${x + wa} ${a} L${x - wb} ${b} M${x - wb} ${b} H${x + wb}"/>`; }).join('')}</g>
  ${rect(x - 70, y - 660, 140, 100, '#8a6a42')}<path d="M${x - 88} ${y - 660} L${x} ${y - 712} L${x + 88} ${y - 660} Z" fill="#5a4630" stroke="${T}" stroke-width="8"/>
  ${rect(x - 26, y - 632, 52, 52, '#ffd36a', 6)}`;
const suelo = (a, b) => `<path d="M-200 1480 Q800 1430 1700 1470 Q2600 1505 3600 1450 V1920 H-200 Z" fill="${a}" stroke="${T}" stroke-width="8"/>
  <path d="M-200 1680 Q900 1620 1800 1700 Q2700 1760 3600 1660 V1920 H-200 Z" fill="${b}"/>
  ${piedras({ x: 200, y: 1520, w: 3000, h: 360 }, { n: 46, color: '#9a7452' })}${trazos({ x: -100, y: 1480, w: 3600, h: 420 }, { n: 160, ang: 4, op: 0.14, largo: 90 })}`;
const llama = (x, y, s, t, i) => { const b = Math.sin(t * 11 + i * 2) * 14; return `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-70 40 Q-90 -40 ${-20 + b} -130 Q-6 -60 24 -80 Q${40 + b} -130 36 -168 Q104 -80 70 40 Q0 80 -70 40 Z" fill="#ff7a1f" stroke="${T}" stroke-width="7"/><path d="M-34 34 Q-40 -10 ${b} -64 Q40 -10 34 34 Q0 56 -34 34 Z" fill="#ffd23a"/></g>`; };

// la bomba de la prueba: una bola de metal con parches y cables
const artefacto = (x, y, s, t) => `<g transform="translate(${x} ${y}) scale(${s})" stroke="${T}" stroke-width="8" stroke-linejoin="round">
  <circle r="120" fill="#8d949c"/><path d="M-120 0 H120 M0 -120 V120" fill="none" stroke-width="6" opacity=".7"/>
  ${[[-62, -58], [62, -58], [-62, 58], [62, 58]].map(([a, b]) => `<circle cx="${a}" cy="${b}" r="26" fill="#c9ced4"/><circle cx="${a}" cy="${b}" r="9" fill="#3a3f46"/>`).join('')}
  <path d="M-62 -58 Q-20 -190 62 -58 M-62 58 Q-175 0 -62 -58 M62 58 Q175 0 62 -58" fill="none" stroke="#2a2420" stroke-width="10"/>
  <rect x="-20" y="-142" width="40" height="30" rx="6" fill="#5a616a"/><circle cy="-148" r="11" fill="${Math.sin(t * 8) > 0 ? '#ff3b30' : '#7a1f14'}"/>
  <ellipse cx="-48" cy="-82" rx="22" ry="10" fill="#fff" opacity=".6" stroke="none" transform="rotate(-35 -48 -82)"/></g>`;

export function desierto(op = {}) {
  const dest = (t) => (op.luz == null || t < op.luz ? 0 : Math.max(0, 1 - (t - op.luz) / 2.2));
  const fondo = (luz, t) => {
    const k = dest(t), pasado = op.luz != null && t >= op.luz;
    let s = `<rect x="-200" y="-100" width="3800" height="2100" fill="#17233f"/><rect x="-200" y="700" width="3800" height="800" fill="#2c3a62"/>${manchas({ x: -200, y: 0, w: 3800, h: 1400 }, { n: 30, op: 0.14, tam: 380 })}${estrellas(t)}
      <circle cx="2010" cy="330" r="92" fill="#f4eecf" stroke="${T}" stroke-width="7"/><circle cx="2046" cy="306" r="82" fill="#17233f"/>`;
    if (op.rojo) { const u = en(t, op.rojo[0], 0.35) * (1 - en(t, op.rojo[1], 0.3)); if (u > 0.01) { s += `<rect x="-200" y="-100" width="3800" height="1600" fill="#b8321a" opacity="${(0.88 * u).toFixed(2)}"/><g opacity="${u.toFixed(2)}">`; for (let i = 0; i < 20; i++) s += llama(-60 + i * 185, 520 + (i % 4) * 190, 1.3 + (i % 3) * 0.4, t, i); s += '</g>'; } }
    s += montanas('#2a2b48', 1330, 4) + montanas('#3b3350', 1430, 9);
    if (pasado) {   // la nube de la prueba, a lo lejos
      const g = en(t, op.luz + 0.2, 2.5), alto = 120 + 560 * g;
      s += `<g stroke="${T}" stroke-width="8"><path d="M1645 1330 Q1680 ${1330 - alto * 0.55} 1640 ${R(1330 - alto)} H1760 Q1722 ${1330 - alto * 0.55} 1756 1330 Z" fill="#c8784a"/>
        ${[[-130, 20, 105], [130, 20, 105], [-70, -50, 125], [80, -55, 120], [0, -95, 135], [0, 10, 140]].map(([x, y, r], i) => `<circle cx="${1700 + x * (0.5 + g * 0.5)}" cy="${R(1330 - alto + y * g)}" r="${R(r * (0.45 + 0.55 * g) + Math.sin(t * 2 + i) * 5)}" fill="${i % 2 ? '#e8955a' : '#f2b46a'}"/>`).join('')}</g>`;
    }
    if (k > 0) s += `<rect x="-200" y="-100" width="3800" height="2100" fill="#fffbe6" opacity="${(Math.min(1, k * 1.5)).toFixed(2)}"/>`;
    return s;
  };
  const medio = (luz, t) => {
    let s = suelo('#b98558', '#9c6c46') + (op.luz != null && t >= op.luz ? '' : torre(1950, 1500)) + cacto(1270, 1560, 1.1) + cacto(2240, 1620, 0.8) + cacto(800, 1540, 0.9) + cacto(2700, 1560, 1.2)
      + rect(1180, 1640, 170, 90, '#8a6238') + rect(1196, 1586, 130, 56, '#a0764a') + txt(1265, 1700, 'TRINITY', 30, '#ffe9b0', 6);
    if (op.colgada != null && t >= op.colgada) {
      const y = 1070 - 70 * (1 - en(t, op.colgada, 0.25));
      s += `<path d="M1950 940 V${R(y - 90)}" stroke="${T}" stroke-width="9" fill="none"/>${artefacto(1950, R(y), 0.72, t)}`;
    }
    if (op.bomba) s += rect(op.bomba[0] - 120, 1520, 240, 50, '#8a6238') + artefacto(op.bomba[0], 1400, 1.05, t);
    if (op.cielo) {
      const u = en(t, op.cielo[0], 0.4) * (1 - en(t, op.cielo[1], 0.25));
      if (u > 0.01) {
        s += `<g transform="translate(1700 560) scale(${u.toFixed(3)})"><circle cx="-190" cy="420" r="30" fill="#fff" stroke="${T}" stroke-width="7"/><circle cx="-150" cy="330" r="50" fill="#fff" stroke="${T}" stroke-width="7"/>
          <path d="M-330 110 Q-450 40 -370 -90 Q-390 -250 -200 -230 Q-90 -360 70 -270 Q260 -340 300 -170 Q450 -120 370 40 Q430 200 220 220 Q120 320 -50 240 Q-250 300 -330 110 Z" fill="#fff" stroke="${T}" stroke-width="10"/>
          <ellipse cx="0" cy="-10" rx="300" ry="190" fill="#7a1f14" stroke="${T}" stroke-width="8"/>`;
        for (let i = 0; i < 6; i++) s += llama(-210 + i * 84, 80 - (i % 2) * 40, 0.9, t, i);
        s += '</g>';
      }
    }
    if (op.papeles != null && t >= op.papeles) {
      const r = azarFijo(23), k = t - op.papeles;
      for (let i = 0; i < 26; i++) { const x = 1480 + r() * 180 + k * (130 + r() * 190), y = 1180 + r() * 120 + Math.sin(k * 5 + i) * 40 + k * k * (14 + r() * 20), g = k * (200 + r() * 200) + i * 40; s += `<path transform="translate(${R(x)} ${R(Math.min(1720, y))}) rotate(${R(g)})" d="M-22 -16 L22 -20 L18 18 L-20 15 Z" fill="#fff" stroke="${T}" stroke-width="5"/>`; }
    }
    return s;
  };
  return lugar('desierto', fondo, medio, (luz, t) => `${cacto(560, 1990, 1.7)}${cacto(2900, 2000, 1.5)}${polvo({ x: 900, y: 900, w: 1600, h: 800 }, t, { n: 30, op: 0.45 })}`,
    { cielo: m(1700, 520), torre: m(1950, 1050), horizonte: m(1700, 1150), nube: m(1700, 800), suelo: m(1700, 1400) });
}

// ---------- interiores ----------
const cuarto = (pared, piso) => `<rect x="-200" y="-100" width="3800" height="2100" fill="${pared}"/>${manchas({ x: -200, y: 0, w: 3800, h: 1500 }, { n: 36, op: 0.13, tam: 300 })}${trazos({ x: -200, y: 0, w: 3800, h: 1500 }, { n: 200, ang: -88, op: 0.08, largo: 90 })}`
  + (piso ? '' : '');
const tablas = (y, color) => { let s = rect(-200, y, 3800, 1920 - y + 100, color); for (let x = -200; x < 3600; x += 190) s += `<path d="M${x} ${y} L${x - 60} 1960" stroke="${T}" stroke-width="5" opacity=".6"/>`; return s + vetas({ x: -200, y, w: 3800, h: 1920 - y }, { n: 30, op: 0.25 }); };
const lampara = (x, y, t) => `<path d="M${x} -100 V${y - 60}" stroke="${T}" stroke-width="9"/><path d="M${x - 90} ${y} Q${x} ${y - 120} ${x + 90} ${y} Z" fill="#2f6a52" stroke="${T}" stroke-width="8"/><ellipse cx="${x}" cy="${y + 6}" rx="44" ry="20" fill="#fff2b0"/>${resplandor(x, y + 40, 320, { color: '#ffd070', op: 0.34, t })}`;
const cajas = (x, y) => rect(x, y - 150, 170, 150, '#a0764a') + `<path d="M${x} ${y - 150} L${x + 170} ${y} M${x + 170} ${y - 150} L${x} ${y}" stroke="${T}" stroke-width="6"/>` + rect(x + 40, y - 262, 120, 112, '#8a6238');

export function guerra(op = {}) {
  const d = op.desde ?? 0;
  const flecha = (x1, y1, cx, cy, x2, y2, t, retraso) => { const u = clamp((t - d - retraso) / 1.4, 0, 1); if (u <= 0) return ''; return `${crece((v) => [(1 - v) ** 2 * x1 + 2 * (1 - v) * v * cx + v * v * x2, (1 - v) ** 2 * y1 + 2 * (1 - v) * v * cy + v * v * y2], u, '#c4271e', 18)}${u > 0.95 ? `<circle cx="${x2}" cy="${y2}" r="26" fill="#c4271e" stroke="${T}" stroke-width="7"/>` : ''}`; };
  const medio = (luz, t) => `${tablas(1480, '#6a4628')}
    ${rect(1200, 380, 1000, 760, '#e6cf9a', 10, 14)}${manchas({ x: 1210, y: 390, w: 980, h: 740 }, { n: 14, op: 0.18, tam: 140 })}
    <g fill="#b99a5c" stroke="${T}" stroke-width="6" stroke-linejoin="round"><path d="M1260 520 Q1370 440 1440 540 Q1520 580 1460 690 L1390 800 Q1360 900 1290 850 Q1230 700 1260 520 Z"/><path d="M1600 500 Q1720 440 1830 500 Q1960 480 2080 560 Q2150 660 2050 720 L1920 690 Q1860 800 1770 760 Q1700 880 1650 740 Q1560 620 1600 500 Z"/><path d="M2020 900 Q2110 860 2140 950 Q2080 1020 2010 980 Z"/></g>
    ${flecha(1400, 640, 1540, 420, 1700, 580, t, 0)}${flecha(2090, 960, 2000, 700, 1800, 640, t, 0.4)}${flecha(1340, 780, 1550, 940, 1760, 720, t, 0.8)}
    ${txt(1700, 480, '1939 – 1945', 66, '#fff2c8')}
    ${rect(1230, 1280, 940, 70, '#7a5230', 12)}${rect(1270, 1350, 50, 190, '#5a3a22')}${rect(2080, 1350, 50, 190, '#5a3a22')}
    ${rect(1300, 1180, 200, 100, '#4a5a3a', 12)}<circle cx="1360" cy="1230" r="28" fill="#c8ccd4" stroke="${T}" stroke-width="6"/><path d="M1470 1180 L1530 1070" stroke="${T}" stroke-width="7"/>
    <path d="M1900 1280 Q1900 1180 1990 1180 Q2080 1180 2080 1280 Z" fill="#6f7a44" stroke="${T}" stroke-width="8"/>${rect(1600, 1250, 220, 30, '#f2ead2')}
    ${cajas(860, 1560)}${cajas(2380, 1560)}${lampara(1700, 250, t)}
    ${[1080, 2330].map((x, i) => `<path d="M${x} 1500 V520" stroke="${T}" stroke-width="12"/><path d="M${x} 530 Q${x + 80} ${510 + Math.sin(t * 3 + i) * 20} ${x + 170} 550 V700 Q${x + 80} ${670 + Math.sin(t * 3 + i) * 20} ${x} 690 Z" fill="${i ? '#2f5da8' : '#c4271e'}" stroke="${T}" stroke-width="7"/>`).join('')}`;
  // la batalla encima del mapa: aviones que cruzan y estallidos
  const avion = (x, y, s) => `<g transform="translate(${R(x)} ${R(y)}) scale(${s})" fill="#46543a" stroke="${T}" stroke-width="8" stroke-linejoin="round">
    <path d="M-130 -6 L-150 -62 L-110 -62 L-80 -20 Z"/><path d="M-140 0 Q-110 -30 60 -30 Q140 -26 150 0 Q140 26 60 28 Q-100 24 -140 0 Z"/>
    <path d="M-20 4 L-70 92 L-20 92 L50 4 Z"/><path d="M70 -28 Q100 -26 112 -12 L70 -10 Z" fill="#9fd0e8"/><ellipse cx="156" cy="0" rx="9" ry="48" fill="#d8d8d8" opacity=".8"/></g>`;
  const estallido = (x, y, u) => (u <= 0 || u >= 1 ? '' : `<g transform="translate(${x} ${y}) scale(${(0.4 + u).toFixed(2)})" opacity="${(1 - u * u).toFixed(2)}">
    <path d="M0 -100 L26 -36 L94 -56 L52 4 L100 52 L30 44 L12 108 L-22 46 L-92 66 L-52 6 L-98 -50 L-30 -36 Z" fill="#ff7a1f" stroke="${T}" stroke-width="9" stroke-linejoin="round"/><circle r="38" fill="#ffd84a"/></g>`);
  const batalla = (t) => {
    if (!op.batalla) return '';
    const k = t - d;
    return [[0, 600, 0.95], [0.35, 760, 0.75], [0.7, 540, 0.6]].map(([r, y, s]) => avion(1150 + (k - r) * 620, y + Math.sin(k * 6 + r * 9) * 12, s)).join('')
      + [[1500, 880, 0.35], [1880, 820, 0.75], [1650, 640, 1.1]].map(([x, y, r]) => estallido(x, y, (k - r) / 0.55)).join('');
  };
  return lugar('guerra', () => cuarto('#4a5240'), (luz, t) => medio(luz, t) + batalla(t), (luz, t) => polvo({ x: 1100, y: 300, w: 1200, h: 1100 }, t, { n: 24 }), { mapa: m(1700, 720), mesa: m(1700, 1250) }, [{ x: 1700, y: 300, r: 500 }]);
}

const casetaP = (x, y, w, h, c) => rect(x, y - h, w, h, c) + `<path d="M${x - 30} ${y - h} L${x + w / 2} ${y - h - 130} L${x + w + 30} ${y - h} Z" fill="#5a3a2c" stroke="${T}" stroke-width="9" stroke-linejoin="round"/>` + rect(x + w * 0.12, y - h * 0.7, w * 0.22, h * 0.3, '#ffd36a', 4, 7) + rect(x + w * 0.66, y - h * 0.7, w * 0.22, h * 0.3, '#ffd36a', 4, 7) + rect(x + w * 0.42, y - h * 0.55, w * 0.18, h * 0.55, '#6a4628');
const alambre = (y) => { let s = ''; for (let x = -100; x < 3500; x += 210) s += rect(x, y - 260, 26, 300, '#7a5a38', 4, 7); for (const h of [-230, -140, -50]) { s += `<path d="M-100 ${y + h} H3500" stroke="${T}" stroke-width="7"/>`; for (let x = -60; x < 3500; x += 105) s += `<path d="M${x - 12} ${y + h - 14} L${x + 12} ${y + h + 14} M${x + 12} ${y + h - 14} L${x - 12} ${y + h + 14}" stroke="${T}" stroke-width="6"/>`; } return s; };

export const pueblo = lugar('pueblo',
  (luz, t) => `<rect x="-200" y="-100" width="3800" height="2100" fill="#8fc0e0"/><rect x="-200" y="600" width="3800" height="900" fill="#f2c88a" opacity=".55"/>${manchas({ x: -200, y: 0, w: 3800, h: 1200 }, { n: 24, op: 0.1, tam: 300 })}${montanas('#8a6a8a', 1180, 15)}${montanas('#a87458', 1330, 21)}${niebla(1180, 220, { t, vel: 20 })}`,
  (luz, t) => `${suelo('#c79463', '#ac7a50')}${casetaP(1230, 1480, 300, 240, '#a08a5a')}${casetaP(1720, 1470, 380, 300, '#8a9a8a')}${casetaP(2250, 1490, 300, 220, '#b0805a')}${casetaP(720, 1500, 320, 230, '#8a9a8a')}
    <g stroke="${T}" stroke-width="9"><path d="M1580 1480 L1610 960 M1700 1480 L1670 960" fill="none"/><path d="M1585 1280 L1690 1120 M1694 1280 L1594 1120" fill="none"/><rect x="1550" y="820" width="180" height="150" rx="24" fill="#c8ccd4"/><path d="M1540 826 L1640 760 L1740 826 Z" fill="#8a8e98"/></g>
    ${humo(1980, 1080, t, { n: 6, alto: 300, op: 0.4 })}${alambre(1680)}
    ${rect(1390, 1330, 620, 210, '#f4e9c8', 14, 12)}${txt(1700, 1420, 'PROHIBIDO', 84, '#c4271e', 8)}${txt(1700, 1508, 'PASAR', 84, '#c4271e', 8)}`,
  (luz, t) => polvo({ x: 800, y: 900, w: 1800, h: 900 }, t, { n: 34, op: 0.5 }),
  { letrero: m(1700, 1420), casas: m(1700, 1200), torre: m(1640, 900) });

export function pizarra(op = {}) {
  const casi = op.casi ?? 1e9;
  const tiza = (x, y, s, tam = 52, color = '#eef2e8') => `<text x="${x}" y="${y}" text-anchor="middle" font-family="Comic Sans MS, Arial" font-weight="700" font-size="${tam}" fill="${color}">${s}</text>`;
  const medio = (luz, t) => `${tablas(1500, '#7a5232')}
    ${rect(1180, 330, 1040, 800, '#8a5a30', 16, 12)}${rect(1210, 360, 980, 740, '#24493a', 6)}${manchas({ x: 1220, y: 370, w: 960, h: 720 }, { n: 18, op: 0.12, tam: 130 })}
    ${tiza(1450, 450, 'E = mc²', 70)}${tiza(1930, 470, '¿N + N → 🔥?', 48)}${tiza(1470, 560, '∫ T(x) dx = ?', 46)}${tiza(1940, 580, 'ΔE &lt; pérdidas', 46)}
    <circle cx="1400" cy="700" r="80" fill="none" stroke="#eef2e8" stroke-width="6"/><ellipse cx="1400" cy="700" rx="150" ry="46" fill="none" stroke="#eef2e8" stroke-width="4" transform="rotate(24 1400 700)"/>
    ${tiza(1900, 720, '¿ARDE EL CIELO?', 56, '#ffe27a')}
    ${tiza(1700, 900, 'CASI IMPOSIBLE', 92)}
    ${t >= casi ? crece((v) => [1450 + Math.cos(v * 6.6 - 3) * 158, 868 + Math.sin(v * 6.6 - 3) * 84], en(t, casi, 0.35), '#ff4a3a', 16) : ''}
    ${rect(1230, 1100, 940, 30, '#6a4628')}${[1300, 1350, 1410].map((x) => rect(x, 1082, 44, 18, '#fff', 5, 4)).join('')}${rect(2020, 1066, 110, 34, '#c8703a', 6, 6)}
    <circle cx="2330" cy="500" r="80" fill="#fff" stroke="${T}" stroke-width="10"/><path d="M2330 500 V445 M2330 500 L2370 520" stroke="${T}" stroke-width="8"/>
    ${rect(860, 520, 210, 270, '#e8dfc0')}<circle cx="965" cy="655" r="60" fill="none" stroke="#2f5da8" stroke-width="8"/><ellipse cx="965" cy="655" rx="95" ry="30" fill="none" stroke="#2f5da8" stroke-width="6"/>
    ${rect(2300, 1220, 300, 50, '#7a5230', 8)}${rect(2320, 1270, 30, 270, '#5a3a22')}${[0, 1, 2].map((i) => rect(2350 + i * 12, 1176 - i * 40, 190, 40, ['#c4271e', '#2f5da8', '#3c7a46'][i], 4, 6)).join('')}
    ${cajas(800, 1560)}${lampara(1700, 190, t)}`;
  return lugar('pizarra', () => cuarto('#6a5a48'), medio, (luz, t) => polvo({ x: 1100, y: 300, w: 1200, h: 1100 }, t, { n: 22 }), { pizarra: m(1700, 730), casi: m(1560, 880) }, [{ x: 1700, y: 240, r: 500 }]);
}

export function apuestas(op = {}) {
  const planeta = op.planeta ?? 1e9;
  const medio = (luz, t) => {
    const u = en(t, planeta, 0.35);
    if (op.sinTablero) return `${suelo('#8a6a4c', '#755640')}${cacto(1100, 1560, 0.9)}${cacto(2350, 1580, 1)}${cajas(2180, 1700)}${rect(960, 1440, 60, 90, '#ffd36a', 14)}${resplandor(990, 1480, 260, { op: 0.45, t })}`;
    let s = `${suelo('#8a6a4c', '#755640')}${rect(1280, 420, 840, 760, '#e6cf9a', 14, 14)}<path d="M1380 1160 L1330 1560 M2020 1160 L2070 1560" stroke="${T}" stroke-width="22"/>`;
    if (u < 0.99) s += `<g opacity="${(1 - u).toFixed(2)}"><path d="M1480 660 H1920 V1010 H1640 L1634 1050 H1560 L1566 1010 H1480 Z" fill="#d98a4a" stroke="${T}" stroke-width="10" stroke-linejoin="round"/>${txt(1700, 850, 'NUEVO', 66)}${txt(1700, 930, 'MÉXICO', 66)}${llama(1840, 700, 0.55, t, 1)}</g>`;
    if (u > 0.01) { s += `<g transform="translate(1700 870) scale(${u.toFixed(3)})"><circle r="260" fill="#2f7ed0" stroke="${T}" stroke-width="11"/><g fill="#4c9a4a" stroke="${T}" stroke-width="6"><path d="M-180 -120 Q-80 -220 -20 -130 Q-40 -50 -100 -40 Q-90 30 -40 70 Q-60 180 -110 130 Q-160 40 -150 -30 Q-210 -60 -180 -120 Z"/><path d="M60 -170 Q180 -190 210 -80 Q150 -50 160 0 Q220 40 170 130 Q90 190 70 80 Q30 30 60 -30 Q20 -100 60 -170 Z"/></g>`; for (let i = 0; i < 7; i++) { const a = i / 7 * 6.28; s += llama(R(Math.cos(a) * 262), R(Math.sin(a) * 262), 0.75, t, i); } s += '</g>'; }
    s += txt(1700, 520, u > 0.5 ? '¿EL PLANETA?' : '¿SOLO AQUÍ?', 62, '#fff2c8');
    s += `${cacto(1100, 1560, 0.9)}${cacto(2350, 1580, 1)}${cajas(2180, 1700)}
      <path d="M1210 1560 q-60 -20 -40 -90 q40 -30 80 0 q20 70 -40 90 Z" fill="#b89a5a" stroke="${T}" stroke-width="8"/>${txt(1208, 1530, '$', 56, '#fff', 8)}
      ${rect(960, 1440, 60, 90, '#ffd36a', 14)}${resplandor(990, 1480, 260, { op: 0.45, t })}`;
    return s;
  };
  return lugar('apuestas', (luz, t) => `<rect x="-200" y="-100" width="3800" height="2100" fill="#1c2648"/>${manchas({ x: -200, y: 0, w: 3800, h: 1300 }, { n: 22, op: 0.14, tam: 340 })}${estrellas(t)}${montanas('#33304c', 1400, 30)}`, medio,
    (luz, t) => `<path d="M-200 -100 H3600 V230 ${Array.from({ length: 19 }, (_, i) => `Q${3500 - i * 200} 360 ${3400 - i * 200} 230`).join(' ')} Z" fill="#8a7a4a" stroke="${T}" stroke-width="10"/>${trazos({ x: 0, y: 0, w: 3400, h: 230 }, { n: 60, ang: -80, op: 0.2 })}`,
    { tablero: m(1700, 850), bolsa: m(1210, 1500) }, [{ x: 990, y: 1480, r: 320 }]);
}

export function reloj(op = {}) {
  const [c3, c2, c1] = op.cuenta ?? [1e9, 1e9, 1e9];
  const medio = (luz, t) => {
    const n = t >= c1 ? '1' : t >= c2 ? '2' : t >= c3 ? '3' : '';
    const desde = n === '1' ? c1 : n === '2' ? c2 : c3;
    const seg = t * Math.PI * 2 / 4;
    let s = `${tablas(1500, '#5a4a3c')}${rect(1150, 1150, 1100, 90, '#7a7468', 10)}
      <circle cx="1700" cy="720" r="380" fill="#8a6a30" stroke="${T}" stroke-width="14"/><circle cx="1700" cy="720" r="330" fill="#f6f0dc" stroke="${T}" stroke-width="10"/>`;
    for (let i = 1; i <= 12; i++) { const a = i / 12 * Math.PI * 2; s += txt(R(1700 + Math.sin(a) * 262), R(720 - Math.cos(a) * 262 + 20), i, 56, T, 0); }
    const ah = (5 + 29 / 60) / 12 * Math.PI * 2, am = 29 / 60 * Math.PI * 2;
    s += `<path d="M1700 720 L${R(1700 + Math.sin(ah) * 160)} ${R(720 - Math.cos(ah) * 160)}" stroke="${T}" stroke-width="26" stroke-linecap="round"/><path d="M1700 720 L${R(1700 + Math.sin(am) * 245)} ${R(720 - Math.cos(am) * 245)}" stroke="${T}" stroke-width="16" stroke-linecap="round"/>
      <path d="M1700 720 L${R(1700 + Math.sin(seg) * 270)} ${R(720 - Math.cos(seg) * 270)}" stroke="#c4271e" stroke-width="8"/><circle cx="1700" cy="720" r="26" fill="#c4271e" stroke="${T}" stroke-width="7"/>
      ${rect(1540, 1160, 320, 66, '#222', 10)}${txt(1700, 1212, '5:29 AM', 52, '#ff5a3a', 0)}
      ${[1240, 2160].map((x, i) => `<circle cx="${x}" cy="1196" r="30" fill="${Math.sin(t * 6 + i * 3) > 0 ? '#ff4a3a' : '#7a2018'}" stroke="${T}" stroke-width="7"/>`).join('')}
      ${cajas(850, 1560)}${cajas(2360, 1560)}${lampara(1130, 330, t)}${lampara(2270, 330, t)}`;
    if (n) { const k = en(t, desde, 0.18); s += txt(1700, 300, n, R(220 + 130 * (1 - k)), '#ffd23a', 24); }
    return s;
  };
  return lugar('reloj', () => `${cuarto('#4c4a46')}${Array.from({ length: 12 }, (_, i) => `<path d="M-200 ${i * 130} H3600" stroke="${T}" stroke-width="5" opacity=".45"/>`).join('')}`, medio,
    (luz, t) => polvo({ x: 1100, y: 300, w: 1200, h: 1100 }, t, { n: 22 }), { reloj: m(1700, 720), cuenta: m(1700, 230) }, [{ x: 1700, y: 720, r: 600 }]);
}

export function prensa(op = {}) {
  const entra = op.entra ?? 0;
  const medio = (luz, t) => {
    const u = en(t, entra, 0.45);
    let lineas = '';
    for (let c = 0; c < 3; c++) for (let i = 0; i < 9; i++) lineas += `<path d="M${-380 + c * 265} ${90 + i * 34} h${200 + ((i * 37 + c * 53) % 40)}" stroke="#6a665c" stroke-width="10" stroke-linecap="round"/>`;
    return `${tablas(-100, '#7a5230')}${trazos({ x: 600, y: 0, w: 2200, h: 1900 }, { n: 90, ang: 2, op: 0.15, largo: 140 })}
      <circle cx="1190" cy="470" r="105" fill="#f4f1ea" stroke="${T}" stroke-width="10"/><circle cx="1190" cy="470" r="72" fill="#5a3a22" stroke="${T}" stroke-width="7"/>${humo(1190, 420, t, { n: 5, alto: 220, op: 0.5, tam: 30 })}
      ${rect(2160, 330, 70, 320, '#2a2a32', 30)}<path d="M2162 650 L2195 720 L2228 650 Z" fill="#e8c890" stroke="${T}" stroke-width="8"/>
      ${[1190, 2200].map((x, i) => `<ellipse cx="${x}" cy="${1450 + i * 40}" rx="130" ry="80" fill="#9aa0aa" stroke="${T}" stroke-width="9"/><circle cx="${x}" cy="${1450 + i * 40}" r="34" fill="#ffd23a" stroke="${T}" stroke-width="7"/>`).join('')}
      <g transform="translate(1700 ${R(930 - (1 - u) * 700)}) rotate(${R((1 - u) * 300 - 4)}) scale(${(1.4 - 0.4 * u).toFixed(2)})">
        ${rect(-430, -480, 860, 940, '#efe8d4', 8, 12)}${manchas({ x: -420, y: -470, w: 840, h: 920 }, { n: 12, op: 0.1, tam: 120 })}
        ${txt(0, -390, 'EL DIARIO DEL DESIERTO', 48, T, 0)}<path d="M-390 -355 H390" stroke="${T}" stroke-width="8"/>
        ${txt(0, -250, 'EXPLOTA', 120, T, 0)}${txt(0, -150, 'DEPÓSITO DE', 92, T, 0)}${txt(0, -50, 'MUNICIONES', 108, T, 0)}
        <path d="M-390 20 H390" stroke="${T}" stroke-width="6"/>${lineas}
      </g>${lampara(1700, 120, t)}`;
  };
  return lugar('prensa', () => cuarto('#4a3a2c'), medio, () => '', { titular: m(1700, 780) }, [{ x: 1700, y: 700, r: 700 }]);
}

export function estudio(op = {}) {
  const l = op.luz ?? 0;
  const medio = (luz, t) => {
    const u = en(t, l, 2);
    return `${tablas(1500, '#3a281c')}${rect(1420, 330, 560, 700, '#101830', 10, 18)}${estrellas(t).replace(/cx="(-?\d+)" cy="(\d+)"/g, (a, x, y) => `cx="${1430 + (((+x % 540) + 540) % 540)}" cy="${340 + (+y % 680)}"`)}
      <path d="M1420 680 H1980 M1700 330 V1030" stroke="${T}" stroke-width="16"/>
      <circle cx="1700" cy="900" r="${R(80 + 260 * u)}" fill="#ffb050" opacity="${(0.32 * u).toFixed(2)}"/>${resplandor(1700, 900, 520, { color: '#ff9040', op: 0.5 * u, t })}
      ${[880, 2300].map((x, i) => rect(x, 420, 300, 1080, '#4a3220') + [0, 1, 2, 3].map((f) => rect(x + 16, 460 + f * 255, 268, 200, '#24160e', 0, 6) + Array.from({ length: 7 }, (_, k) => rect(x + 24 + k * 36, 500 + f * 255 + ((k + f + i) % 3) * 14, 30, 160 - ((k + f + i) % 3) * 14, ['#8a2f2a', '#2f5d4a', '#2f4a7a', '#8a6a2a'][(k + f * 2 + i) % 4], 3, 5)).join('')).join('')).join('')}
      <circle cx="1270" cy="1250" r="90" fill="#2f7ed0" stroke="${T}" stroke-width="9"/><path d="M1230 1210 q50 -30 80 20 q-30 50 -70 20 Z" fill="#4c9a4a"/>${rect(1230, 1340, 80, 30, '#8a6a2a')}
      ${rect(2000, 1290, 260, 40, '#6a4628', 8)}${rect(2030, 1330, 28, 180, '#4a3220')}${rect(2200, 1330, 28, 180, '#4a3220')}${rect(2060, 1252, 150, 38, '#c4271e', 4)}
      ${lampara(2120, 700, t)}`;
  };
  return lugar('estudio', () => cuarto('#2a2430'), medio, (luz, t) => polvo({ x: 1100, y: 300, w: 1200, h: 1100 }, t, { n: 22 }), { ventana: m(1700, 700), sillon: m(1700, 1300) }, [{ x: 2120, y: 740, r: 360 }]);
}
