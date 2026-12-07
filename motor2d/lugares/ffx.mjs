// LUGARES del Short de Final Fantasy X (diseños propios, estilo del canal, sin nada oficial).
//   aldea(op)     → pueblo ante una estatua enorme; detrás, en el cielo, la sombra de la criatura (escenas 1 y 13)
//   mar           → mar oscuro con el cartel FINAL FANTASY X (tipografía propia)
//   consola       → consola portátil y cartucho genéricos, de diseño propio
//   mapa(op)      → mapa de pergamino: Bevelle (máquinas) y Zanarkand (luz); op.desde = segundo en que crecen las flechas
//   zanarkand(op) → ciudad de torres de luz; op.llamas = en llamas
//   plaza(op)     → plaza con estatuas brillantes y la ciudad de luz flotando; op.desde = segundo en que empieza el hechizo
//   abismo(op)    → vacío donde se forma la criatura; op.desde = segundo en que empieza; op.ojos = 'rojos' | 'apagados'
//   costa(op)     → costa y pueblo arrasados por la criatura
//   templo        → templo de Yevon con el símbolo en el altar
//   llanura(op)   → llanura en ruinas donde cae y se rehace la criatura; op.desde, op.caeEn, op.vuelveEn
//   criatura(...) → la criatura colosal de piedra y sombra con ojos rojos (diseño propio, nada que ver con el original)
import { T, azarFijo, clamp } from '../util.mjs';
import { texturizar, manchas, trazos, vetas, hierba, piedras, niebla, rayos, resplandor, humo, pajaros, polvo, salpicaduras } from '../textura.mjs';
import { simboloYevon } from '../simbolo_yevon.mjs';

const ANCHO = 3400, ALTO = 1920;
const ORO = '#e0b440';

const lugar = (nombre, fondo, medio, frente, marcas, brillos = []) => ({
  nombre, ancho: ANCHO, alto: ALTO, suelo: 1600,
  capas: [{ nombre: 'fondo', p: 0.7, dibujar: fondo }, { nombre: 'medio', p: 1, dibujar: medio }, { nombre: 'personajes', p: 1 }, { nombre: 'frente', p: 1.3, dibujar: frente }],
  marcas: { todo: { x: 1700, y: 1000, capa: 'medio' }, ...marcas }, brillos,
});

const grad = (id, stops, x2 = 0, y2 = 1) => `<defs><linearGradient id="${id}" x1="0" y1="0" x2="${x2}" y2="${y2}">${stops.map(([o, c]) => `<stop offset="${o}" stop-color="${c}"/>`).join('')}</linearGradient></defs>`;
const cielo = (id, stops, h = 1500) => grad(id, stops) + `<rect x="-300" y="-400" width="${ANCHO + 600}" height="${h + 400}" fill="url(#${id})"/>`;
const estrellas = (n, sem, t, ymax, color = '#fff6d8') => {
  const az = azarFijo(sem); let s = '';
  for (let i = 0; i < n; i++) { const x = az() * ANCHO, y = az() * ymax, r = 1.5 + az() * 3.2, o = 0.45 + 0.4 * Math.sin(t * 2 + i * 1.7); s += `<circle cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" r="${r.toFixed(1)}" opacity="${o.toFixed(2)}"/>`; }
  return `<g fill="${color}">${s}</g>`;
};
const montes = (y, alto, color, sem, borde = 8) => {
  const az = azarFijo(sem); let d = `M-300 ${y + alto + 600} L-300 ${y}`;
  for (let x = -300; x < ANCHO + 400; x += 220) d += ` L${x + 110} ${(y - az() * alto).toFixed(0)} L${x + 220} ${(y - az() * alto * 0.3).toFixed(0)}`;
  return `<path d="${d} L${ANCHO + 400} ${y + alto + 600} Z" fill="${color}" stroke="${T}" stroke-width="${borde}" stroke-linejoin="round"/>`;
};
const nubes = (sem, n, ymin, ymax, color, op, t, vel = 14) => {
  const az = azarFijo(sem); let s = '';
  for (let i = 0; i < n; i++) {
    const x = ((az() * (ANCHO + 800) + t * vel * (0.5 + az())) % (ANCHO + 800)) - 400, y = ymin + az() * (ymax - ymin), w = 220 + az() * 300;
    s += `<g><ellipse cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" rx="${w.toFixed(0)}" ry="${(w * 0.17).toFixed(0)}"/><ellipse cx="${(x + w * 0.5).toFixed(0)}" cy="${(y - w * 0.07).toFixed(0)}" rx="${(w * 0.6).toFixed(0)}" ry="${(w * 0.16).toFixed(0)}"/></g>`;
  }
  return `<g fill="${color}" opacity="${op}">${s}</g>`;
};
const casita = (x, y, w, h, { techo = '#6a4a2a', pared = '#a8896a', luzOn = true, t = 0 } = {}) => `<g stroke="${T}" stroke-width="7" stroke-linejoin="round">
  <rect x="${x - w / 2}" y="${y - h}" width="${w}" height="${h}" fill="${pared}"/>
  <path d="M${x - w / 2 - 24} ${y - h} L${x} ${y - h - h * 0.55} L${x + w / 2 + 24} ${y - h} Z" fill="${techo}"/>
  <rect x="${x - w * 0.12}" y="${y - h * 0.55}" width="${w * 0.24}" height="${h * 0.55}" fill="#3a2418"/>
  <rect x="${x - w * 0.4}" y="${y - h * 0.72}" width="${w * 0.2}" height="${h * 0.22}" fill="${luzOn ? '#ffd27a' : '#2a2a3a'}"/>
  <rect x="${x + w * 0.2}" y="${y - h * 0.72}" width="${w * 0.2}" height="${h * 0.22}" fill="${luzOn ? '#ffd27a' : '#2a2a3a'}"/>
  <path d="M${x - w / 2} ${y - h * 0.3} h${w}" stroke-width="4" opacity=".4"/></g>`;
const antorcha = (x, y, t, h = 220) => {
  const ll = 1 + 0.15 * Math.sin(t * 13 + x) + 0.08 * Math.sin(t * 29);
  return `<g stroke="${T}" stroke-width="7" stroke-linejoin="round"><rect x="${x - 8}" y="${y - h}" width="16" height="${h}" fill="#5a3a22"/>
    <path transform="translate(${x} ${y - h}) scale(${ll})" d="M0 -80 Q-34 -30 -16 0 L16 0 Q34 -30 0 -80 Z" fill="#ff8a2a"/>
    <path transform="translate(${x} ${y - h}) scale(${ll * 0.55})" d="M0 -70 Q-20 -26 0 0 Q20 -26 0 -70 Z" fill="#ffe27a" stroke="none"/></g>`;
};

// ======================= LA CRIATURA =======================
// Colosal, de piedra y sombra. forma 0..1 = las piezas vuelan hasta juntarse. siluet = solo sombra (escena 1).
export function criatura(cx, cy, s = 1, { t = 0, forma = 1, ojos = 'rojos', siluet = false, humoOp = 0.55, caida = 0 } = {}) {
  const k = 1 - forma, w = Math.max(4, 9 / s);
  const A = siluet ? '#0c0a14' : '#6b6a76', B = siluet ? '#0c0a14' : '#4a4955', C = siluet ? '#0c0a14' : '#3a3944';
  const trazo = siluet ? 'none' : T;
  const op = clamp(forma * 4 + 0.08, 0, 1);
  const pz = (dx, dy, rot, svg) => `<g transform="translate(${(dx * k).toFixed(1)} ${(dy * k).toFixed(1)}) rotate(${(rot * k).toFixed(1)})" opacity="${op}">${svg}</g>`;
  const P = (d, c) => `<path d="${d}" fill="${c}" stroke="${trazo}" stroke-width="${w}" stroke-linejoin="round"/>`;
  const sp = (m) => (x) => x * m;
  const lado = (m) => {
    const X = (v) => v * m;
    return pz(m * 700, -200, m * 40, P(`M${X(300)} -430 L${X(470)} -700 L${X(560)} -520 L${X(500)} -360 Z`, B)
      + P(`M${X(330)} -520 L${X(520)} -640 L${X(520)} -470 Z`, A))
      + pz(m * 800, 400, m * 30, P(`M${X(380)} -460 Q${X(540)} -360 ${X(560)} -200 L${X(580)} -60 Q${X(540)} 20 ${X(470)} -20 L${X(470)} -140 Q${X(430)} -260 ${X(300)} -330 Z`, A)
        + P(`M${X(500)} -360 Q${X(560)} -240 ${X(540)} -110`, C).replace('fill="' + C + '"', 'fill="none"')
        + P(`M${X(440)} -40 L${X(600)} -50 L${X(620)} 30 L${X(430)} 40 Z`, B))
      + pz(m * 300, -600, m * 25, P(`M${X(150)} -760 Q${X(260)} -900 ${X(230)} -1040 Q${X(180)} -930 ${X(100)} -840 Z`, B));
  };
  const cuerpo = pz(0, 500, 0, P('M-270 0 L-310 -420 L-190 -640 L190 -640 L310 -420 L270 0 Z', A)
    + P('M-270 0 L-120 0 L-170 -380 L-310 -420 Z', B)
    + `<path d="M-230 -140 L-150 -200 L-190 -300 M170 -60 L90 -150 L140 -250 M-50 -560 L0 -480 L60 -560" fill="none" stroke="${C}" stroke-width="${w * 0.9}" stroke-linecap="round" opacity="${siluet ? 0 : 0.8}"/>`
    + (siluet ? '' : `<ellipse cx="0" cy="-390" rx="84" ry="94" fill="#0a0810" stroke="${T}" stroke-width="${w}"/><ellipse cx="0" cy="-390" rx="52" ry="62" fill="#3a1a5a" opacity="${0.5 + 0.2 * Math.sin(t * 3)}"/>`));
  const cabeza = pz(0, -600, 0, P('M-130 -620 L-160 -760 L-70 -830 L70 -830 L160 -760 L130 -620 Z', A)
    + P('M-130 -620 L-60 -620 L-80 -780 L-160 -760 Z', B)
    + `<path d="M-90 -668 l22 22 l22 -22 l22 22 l22 -22 l22 22 l22 -22" fill="none" stroke="${siluet ? '#0c0a14' : '#1a1820'}" stroke-width="${w}" stroke-linejoin="round"/>`);
  const brilloOjo = ojos === 'rojos';
  const pulso = 0.8 + 0.2 * Math.sin(t * 4);
  const ojosSvg = siluet
    ? `<g opacity=".95"><path d="M-92 -738 L-30 -722 L-38 -708 L-92 -722 Z M92 -738 L30 -722 L38 -708 L92 -722 Z" fill="#ff2a2a"/></g>`
    : `<g opacity="${op}">${brilloOjo ? `<circle cx="-62" cy="-722" r="${70 * pulso}" fill="#ff2a2a" opacity=".28"/><circle cx="62" cy="-722" r="${70 * pulso}" fill="#ff2a2a" opacity=".28"/>` : ''}
      <path d="M-96 -742 L-28 -722 L-40 -704 L-96 -722 Z M96 -742 L28 -722 L40 -704 L96 -722 Z" fill="${brilloOjo ? '#ff3030' : '#555'}" stroke="${T}" stroke-width="${w * 0.6}" stroke-linejoin="round"/></g>`;
  let humoS = '';
  for (let i = 0; i < 9; i++) {
    const u = (t * 0.22 + i / 9) % 1, bx = -330 + (i * 83) % 660, y = -u * 560, r = 90 + u * 130;
    humoS += `<circle cx="${(bx + Math.sin(u * 5 + i) * 40).toFixed(0)}" cy="${y.toFixed(0)}" r="${r.toFixed(0)}" fill="#0c0a14" opacity="${(humoOp * Math.sin(u * Math.PI) * forma).toFixed(3)}"/>`;
  }
  const tilt = caida ? `rotate(${caida * 28} 0 0) translate(0 ${caida * 220})` : '';
  return `<g transform="translate(${cx} ${cy}) scale(${s})"><g transform="${tilt}">${humoS}${lado(-1)}${lado(1)}${cuerpo}<g transform="translate(0 -690) scale(1.4) translate(0 690)">${cabeza}${ojosSvg}</g></g></g>`;
}

// ======================= ALDEA (escenas 1 y 13) =======================
function aldeaFondo(luz, t) {
  return cielo('cAldea', [[0, '#1b1830'], [0.45, '#4a3a58'], [0.8, '#b8745a'], [1, '#e0a070']], 1450)
    + estrellas(60, 3, t, 500, '#e8e0f0')
    + criatura(1700, 1330, 1.55, { t, siluet: true, humoOp: 0.6 })
    + nubes(11, 7, 380, 900, '#2a2240', 0.5, t, 10)
    + montes(1180, 260, '#2c2840', 12) + montes(1280, 150, '#221e32', 13)
    + niebla(1250, 260, { op: 0.45, t, vel: 12 })
    + pajaros(300, 700, t, { n: 4, vel: 50 });
}
function estatua(t) {
  return `<g stroke="${T}" stroke-width="9" stroke-linejoin="round">
    <path d="M1440 1560 L1480 1400 L1920 1400 L1960 1560 Z" fill="#8a8a92"/><rect x="1500" y="1330" width="400" height="80" fill="#7a7a84"/>
    <path d="M1540 1330 L1580 960 L1820 960 L1860 1330 Z" fill="#8c8c96"/>
    <path d="M1580 1030 L1380 760 L1320 790 L1380 880 L1540 1100 Z" fill="#8c8c96"/><path d="M1820 1030 L2020 760 L2080 790 L2020 880 L1860 1100 Z" fill="#8c8c96"/>
    <circle cx="1700" cy="880" r="94" fill="#9a9aa4"/><path d="M1600 900 Q1700 760 1800 900 Q1760 840 1700 836 Q1640 840 1600 900 Z" fill="#6a6a74"/>
    <path d="M1700 1040 L1700 1320 M1630 1100 L1630 1300 M1770 1100 L1770 1300" fill="none" stroke="#5a5a64" stroke-width="7"/>
    <path d="M1580 960 L1620 1330 L1560 1330 Z" fill="#000" opacity=".16" stroke="none"/></g>
    <path d="M1520 1090 Q1560 1140 1540 1210 M1840 1060 Q1880 1130 1860 1200" fill="none" stroke="#4a6a3a" stroke-width="12" stroke-linecap="round" opacity=".8"/>
    <circle cx="1665" cy="880" r="8" fill="#ff3a3a" opacity="${0.25 + 0.2 * Math.sin(t * 2)}"/><circle cx="1735" cy="880" r="8" fill="#ff3a3a" opacity="${0.25 + 0.2 * Math.sin(t * 2)}"/>`;
}
function aldeaMedio(luz, t) {
  let s = `<rect x="-300" y="1360" width="${ANCHO + 600}" height="800" fill="#4e3d36" stroke="${T}" stroke-width="8"/>
    <path d="M1560 1560 Q1700 1500 1840 1560 L2200 2000 L1200 2000 Z" fill="#6a5448" opacity=".75"/>`;
  s += casita(400, 1480, 360, 260, { t }) + casita(900, 1440, 300, 220, { techo: '#5a3a2a', t }) + casita(2550, 1440, 320, 230, { techo: '#5a3a2a', t }) + casita(3050, 1490, 380, 270, { t });
  s += estatua(t) + antorcha(1400, 1640, t) + antorcha(2000, 1640, t) + antorcha(1250, 1700, t, 180) + antorcha(2150, 1700, t, 180);
  s += `<g stroke="${T}" stroke-width="7"><rect x="640" y="1590" width="110" height="100" rx="14" fill="#8a5a2a"/><rect x="2780" y="1580" width="120" height="110" rx="14" fill="#8a5a2a"/><path d="M640 1626 h110 M2780 1620 h120" stroke-width="5"/></g>`;
  return s + resplandor(1400, 1480, 420, { color: '#ff9a3a', op: 0.4, t }) + resplandor(2000, 1480, 420, { color: '#ff9a3a', op: 0.4, t }) + humo(400, 1260, t, { n: 5, alto: 500, color: '#b0a0b0', op: 0.3, tam: 40 });
}
export function aldea(op = {}) {
  const base = lugar('aldea', aldeaFondo, aldeaMedio, () => `<g stroke="${T}" stroke-width="10" stroke-linejoin="round"><path d="M-100 1960 L-60 1700 L120 1640 L260 1780 L300 1960 Z" fill="#3a3430"/><path d="M3200 1960 L3250 1720 L3420 1680 L3520 1960 Z" fill="#3a3430"/></g>`,
    { estatua: { x: 1700, y: 960, capa: 'medio' }, pueblo: { x: 1700, y: 1700, capa: 'medio' }, sombra: { x: 1700, y: 420, capa: 'fondo' }, ojos: { x: 1700, y: 250, capa: 'fondo' }, cielo: { x: 1700, y: 300, capa: 'fondo' } },
    [{ x: 1400, y: 1480, r: 420, capa: 'medio' }, { x: 2000, y: 1480, r: 420, capa: 'medio' }]);
  return texturizar(base, {
    fondo: () => manchas({ x: -300, y: -300, w: ANCHO + 600, h: 1400 }, { n: 40, op: 0.3, tam: 320, semilla: 31, claras: 0.35 }) + trazos({ x: -300, y: 0, w: ANCHO + 600, h: 1000 }, { n: 160, op: 0.12, largo: 160, ang: -8, ancho: 9, semilla: 32, color: '#100c1c', varia: 6 }),
    medio: () => manchas({ x: -300, y: 1360, w: ANCHO + 600, h: 700 }, { n: 40, op: 0.34, tam: 220, semilla: 33 }) + trazos({ x: -300, y: 1380, w: ANCHO + 600, h: 600 }, { n: 220, op: 0.28, largo: 40, ang: -80, ancho: 6, semilla: 34, color: '#2a1e1a' })
      + hierba(-300, ANCHO + 300, 1390, { semilla: 35, alto: 38, color: '#3a4a2a', claro: '#56683a' }) + piedras({ x: -300, y: 1440, w: ANCHO + 600, h: 480 }, { n: 26, semilla: 36, color: '#7a756e' })
      + vetas({ x: 1500, y: 1420, w: 400, h: 120 }, { n: 4, op: 0.4, semilla: 37 }),
    frente: () => hierba(-300, 1000, 1990, { semilla: 38, alto: 150, paso: 60, color: '#34452a', claro: '#4e6234' }) + hierba(2400, ANCHO + 300, 1995, { semilla: 39, alto: 140, paso: 60, color: '#34452a', claro: '#4e6234' }),
  });
}

// ======================= MAR + CARTEL (escena 2) =======================
function marFondo(luz, t) {
  return cielo('cMar', [[0, '#04060f'], [0.6, '#0c1a3c'], [1, '#1f3a6a']], 1100) + estrellas(110, 5, t, 900, '#dfe8ff')
    + `<circle cx="2550" cy="330" r="150" fill="#f2f0dc" stroke="${T}" stroke-width="8"/><circle cx="2500" cy="290" r="26" fill="#d8d6c0"/><circle cx="2610" cy="380" r="36" fill="#d8d6c0"/><circle cx="2550" cy="330" r="260" fill="#cfe0ff" opacity=".14"/>`
    + nubes(21, 5, 250, 700, '#1a2a50', 0.7, t, 8) + montes(1080, 120, '#0a1228', 22);
}
function marMedio(luz, t) {
  let s = `<rect x="-300" y="1060" width="${ANCHO + 600}" height="900" fill="#0b1a3a" stroke="${T}" stroke-width="8"/>`;
  s += `<path d="M2450 1070 L2650 1070 L2760 1900 L2340 1900 Z" fill="#cfe0ff" opacity=".13"/>`;
  for (let r = 0; r < 14; r++) {
    const y = 1100 + r * 58, a = 8 + r * 1.6, w = 160 + r * 24, off = (t * (24 + r * 5)) % (w * 2);
    let d = `M${-w * 2 - off} ${y}`;
    for (let x = -w * 2 - off; x < ANCHO + w * 2; x += w) d += ` q${w / 2} ${-a} ${w} 0`;
    s += `<path d="${d}" fill="none" stroke="${r % 2 ? '#3a5a9a' : '#6a8aca'}" stroke-width="${5 + r * 0.5}" stroke-linecap="round" opacity="${0.35 + r * 0.03}"/>`;
  }
  // cartel con tipografía propia: serif gruesa dorada con borde negro y adornos de píxel
  const sp = (x, y, r) => `<path d="M${x} ${y - r} L${x + r * 0.22} ${y - r * 0.22} L${x + r} ${y} L${x + r * 0.22} ${y + r * 0.22} L${x} ${y + r} L${x - r * 0.22} ${y + r * 0.22} L${x - r} ${y} L${x - r * 0.22} ${y - r * 0.22} Z" fill="#fff6c8" stroke="${T}" stroke-width="5"/>`;
  s += `<defs><linearGradient id="oroT" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff2b0"/><stop offset=".55" stop-color="#e8b440"/><stop offset="1" stop-color="#a8701c"/></linearGradient></defs>
    <g font-family="Georgia, 'Times New Roman', serif" font-weight="900" text-anchor="middle" stroke="${T}" stroke-linejoin="round">
    <text x="1700" y="560" font-size="215" letter-spacing="8" fill="url(#oroT)" stroke-width="24" paint-order="stroke">FINAL</text>
    <text x="1700" y="760" font-size="165" letter-spacing="4" fill="url(#oroT)" stroke-width="22" paint-order="stroke">FANTASY</text>
    <text x="1700" y="1080" font-size="360" fill="url(#oroT)" stroke-width="28" paint-order="stroke">X</text></g>`;
  for (let i = 0; i < 9; i++) s += `<rect x="${1700 - 450 + i * 100}" y="1160" width="64" height="26" fill="${i % 2 ? '#2fd6ea' : '#7b4dff'}" stroke="${T}" stroke-width="5"/>`;
  s += sp(1230, 470, 36) + sp(2170, 470, 36) + sp(1330, 940, 30) + sp(2070, 940, 30);
  return s;
}
export const mar = texturizar(lugar('mar', marFondo, marMedio, () => niebla(1950, 260, { op: 0.4 }), { cartel: { x: 1700, y: 1000, capa: 'medio' }, mar: { x: 1700, y: 1500, capa: 'medio' }, luna: { x: 2550, y: 330, capa: 'fondo' } }), {
  fondo: () => manchas({ x: -300, y: -300, w: ANCHO + 600, h: 1300 }, { n: 30, op: 0.28, tam: 300, semilla: 41, claras: 0.2 }),
  medio: (luz, t) => manchas({ x: -300, y: 1060, w: ANCHO + 600, h: 900 }, { n: 34, op: 0.3, tam: 220, semilla: 42, claras: 0.2 }) + niebla(1090, 200, { op: 0.45, t, vel: 10 }) + polvo({ x: 700, y: 500, w: 2000, h: 700 }, t, { n: 30, op: 0.5 }),
});

// ======================= CONSOLA GENÉRICA =======================
function consolaFondo() {
  return grad('cCons', [[0, '#14122a'], [1, '#2a2048']]) + `<rect x="-300" y="-300" width="${ANCHO + 600}" height="1700" fill="url(#cCons)"/>`
    + `<g stroke="${T}" stroke-width="8"><rect x="300" y="300" width="360" height="460" fill="#3a2a5a"/><rect x="330" y="330" width="300" height="190" fill="#7b4dff"/><rect x="330" y="540" width="300" height="190" fill="#2fd6ea"/>
    <rect x="2700" y="260" width="420" height="320" fill="#2a2048"/><path d="M2740 540 l60 -90 l50 60 l60 -120 l60 150 l60 -50 l50 80 Z" fill="#7b4dff"/></g>`;
}
function consolaMedio(luz, t) {
  const px = (x, y, c) => `<rect x="${1530 + x * 24}" y="${1120 + y * 24}" width="25" height="25" fill="${c}"/>`;
  let pant = `<rect x="1520" y="1110" width="360" height="264" fill="#0b1630"/>`;
  for (let i = 0; i < 15; i++) pant += px(i, 10, '#3a8a3a') + px(i, 9, i % 3 ? '#4aaa4a' : '#3a8a3a');
  for (let i = 4; i < 11; i++) for (let j = 4; j < 9; j++) pant += px(i, j, j < 6 ? '#b8a8e8' : '#8a7ac8');
  pant += px(6, 2, '#ffe27a') + px(10, 3, '#ffe27a') + px(2, 3, '#fff') + px(13, 1, '#fff') + px(7, 8, '#2fd6ea') + px(8, 8, '#2fd6ea');
  return `<rect x="-300" y="1450" width="${ANCHO + 600}" height="600" fill="#6a4a30" stroke="${T}" stroke-width="8"/>
    <g stroke="${T}" stroke-width="9" stroke-linejoin="round">
    <rect x="1280" y="1020" width="840" height="470" rx="70" fill="#2a9d8f"/><rect x="1280" y="1400" width="840" height="90" rx="40" fill="#1d756a"/>
    <rect x="1480" y="1070" width="440" height="330" rx="22" fill="#14202a"/></g>${pant}
    <g stroke="${T}" stroke-width="7"><path d="M1350 1230 h70 v-70 h60 v70 h70 v60 h-70 v70 h-60 v-70 h-70 Z" fill="#14202a"/><circle cx="2010" cy="1210" r="42" fill="#e0453a"/><circle cx="2075" cy="1290" r="42" fill="#f2c14e"/></g>
    <g stroke="${T}" stroke-width="7" stroke-linejoin="round"><rect x="2300" y="1180" width="300" height="300" rx="26" fill="#8a8a96"/><rect x="2340" y="1220" width="220" height="150" rx="10" fill="#e8e0c8"/><path d="M2360 1250 h180 M2360 1290 h120 M2360 1330 h150" stroke-width="10" stroke="#7b4dff"/><rect x="2370" y="1470" width="160" height="26" fill="#d8c060"/></g>
    <g stroke="${T}" stroke-width="7"><path d="M560 1500 L610 1130 L690 1130 L740 1500 Z" fill="#c9973a"/><path d="M520 1130 Q650 960 780 1130 Z" fill="#e0453a"/></g>`
    + resplandor(1700, 1240, 600, { color: '#9ff3fb', op: 0.35, t }) + resplandor(650, 1100, 420, { color: '#ffb050', op: 0.4, t });
}
export const consola = texturizar(lugar('consola', consolaFondo, consolaMedio, () => `<g stroke="${T}" stroke-width="10"><path d="M-100 1960 L100 1740 L360 1960 Z" fill="#2a2048"/></g>`, { consola: { x: 1700, y: 1250, capa: 'medio' }, pantalla: { x: 1700, y: 1240, capa: 'medio' }, cartucho: { x: 2450, y: 1330, capa: 'medio' } },
  [{ x: 1700, y: 1240, r: 500, capa: 'medio' }]), {
  fondo: () => manchas({ x: -300, y: -300, w: ANCHO + 600, h: 1700 }, { n: 30, op: 0.3, tam: 300, semilla: 51 }),
  medio: (luz, t) => vetas({ x: -300, y: 1460, w: ANCHO + 600, h: 460 }, { n: 16, op: 0.4, semilla: 52 }) + trazos({ x: -300, y: 1460, w: ANCHO + 600, h: 460 }, { n: 100, op: 0.2, largo: 160, ang: 2, ancho: 7, semilla: 53, color: '#2a1608', varia: 6 }) + polvo({ x: 1200, y: 800, w: 1000, h: 700 }, t, { n: 24 }),
});

// ======================= MAPA (escena 3) =======================
function engranaje(x, y, r, t, v = 1) {
  let d = '';
  for (let i = 0; i < 12; i++) { const a0 = (i / 12) * 6.283 + t * v * 0.3, a1 = a0 + 0.26, a2 = a0 + 0.52; d += `${i ? 'L' : 'M'}${(x + Math.cos(a0) * r * 0.82).toFixed(0)} ${(y + Math.sin(a0) * r * 0.82).toFixed(0)} L${(x + Math.cos(a0 + 0.06) * r).toFixed(0)} ${(y + Math.sin(a0 + 0.06) * r).toFixed(0)} L${(x + Math.cos(a1) * r).toFixed(0)} ${(y + Math.sin(a1) * r).toFixed(0)} L${(x + Math.cos(a1 + 0.06) * r * 0.82).toFixed(0)} ${(y + Math.sin(a1 + 0.06) * r * 0.82).toFixed(0)} `; }
  return `<path d="${d}Z" fill="#7a6a58" stroke="${T}" stroke-width="7" stroke-linejoin="round"/><circle cx="${x}" cy="${y}" r="${r * 0.3}" fill="#e6d3a8" stroke="${T}" stroke-width="6"/>`;
}
const canon = (x, y, a = -20) => `<g transform="translate(${x} ${y}) rotate(${a})" stroke="${T}" stroke-width="7" stroke-linejoin="round"><rect x="-70" y="-26" width="150" height="52" rx="18" fill="#4a4a52"/><rect x="60" y="-34" width="34" height="68" rx="10" fill="#33333a"/><circle cx="-30" cy="42" r="34" fill="#6a4a2a"/></g>`;
const torreLuz = (x, y, h, t, c = '#bfe8ff') => `<g stroke="${T}" stroke-width="7" stroke-linejoin="round"><path d="M${x - 34} ${y} L${x - 22} ${y - h} L${x + 22} ${y - h} L${x + 34} ${y} Z" fill="#f4f0e2"/>
  <path d="M${x - 22} ${y - h} L${x} ${y - h - 70} L${x + 22} ${y - h} Z" fill="${ORO}"/><circle cx="${x}" cy="${y - h - 84}" r="${12 + Math.sin(t * 3 + x) * 2}" fill="${c}"/></g>
  <path d="M${x} ${y - h - 84} L${x - 40} ${y - h - 600} L${x + 40} ${y - h - 600} Z" fill="${c}" opacity=".16"/>`;
export function mapa(op = {}) {
  const d0 = op.desde ?? 0;
  const fondo = () => `<rect x="-300" y="-300" width="${ANCHO + 600}" height="${ALTO + 600}" fill="#cdb280"/>`;
  const medio = (luz, t) => {
    const u = clamp((t - d0 - 2.4) / 1.6, 0, 1), u2 = clamp((t - d0 - 3.0) / 1.6, 0, 1);
    let s = `<defs><radialGradient id="perg" cx=".5" cy=".5" r=".75"><stop offset=".6" stop-color="#ead8ac"/><stop offset="1" stop-color="#c9a86a"/></radialGradient></defs>
      <rect x="120" y="100" width="${ANCHO - 240}" height="${ALTO - 200}" fill="url(#perg)" stroke="${T}" stroke-width="14"/>
      <rect x="170" y="150" width="${ANCHO - 340}" height="${ALTO - 300}" fill="none" stroke="#7a3a22" stroke-width="8" stroke-dasharray="26 14"/>`;
    // mar a los lados, estrecho en el centro
    s += `<path d="M1500 150 Q1620 700 1560 1000 Q1640 1400 1540 1770 L1860 1770 Q1760 1400 1840 1000 Q1780 700 1900 150 Z" fill="#9ec3d0" stroke="${T}" stroke-width="7" opacity=".8"/>`;
    // Bevelle (izquierda): máquinas
    s += `<path d="M260 1500 Q400 1180 780 1160 Q1200 1100 1500 1400 L1500 1700 L260 1700 Z" fill="#a89a82" stroke="${T}" stroke-width="9"/>`;
    for (let i = 0; i < 6; i++) s += `<g stroke="${T}" stroke-width="7"><rect x="${420 + i * 150}" y="${1180 - (i % 3) * 70 + 100}" width="100" height="${210 + (i % 3) * 70}" fill="#7a7068"/><rect x="${440 + i * 150}" y="${1150 - (i % 3) * 70 + 100}" width="26" height="70" fill="#4a4048"/></g>`;
    s += engranaje(620, 980, 110, t) + engranaje(790, 1060, 70, t, -1.6) + engranaje(1010, 940, 130, t, -1) + engranaje(1240, 1050, 85, t, 1.6) + canon(520, 1480, -25) + canon(1220, 1500, -15) + canon(880, 1560, -30)
      + humo(700, 1000, t, { n: 5, alto: 380, color: '#5a5058', op: 0.4, tam: 40 }) + humo(1150, 960, t + 1, { n: 5, alto: 380, color: '#5a5058', op: 0.4, tam: 40 });
    // Zanarkand (derecha): torres de luz e invocadores
    s += `<path d="M1900 1400 Q2200 1100 2600 1150 Q3000 1100 3160 1500 L3160 1700 L1900 1700 Z" fill="#c8d8c0" stroke="${T}" stroke-width="9"/>`;
    [2150, 2350, 2560, 2760, 2960].forEach((x, i) => { s += torreLuz(x, 1500 - (i % 2) * 40, 330 - (i % 3) * 60, t); });
    [2250, 2650, 2860].forEach((x, i) => { s += `<g stroke="${T}" stroke-width="6" stroke-linejoin="round"><circle cx="${x}" cy="1570" r="26" fill="#fbfaf5"/><path d="M${x - 30} 1700 Q${x} 1590 ${x + 30} 1700 Z" fill="${['#3b57a8', '#7a3ba8', '#2f8a7a'][i]}"/><line x1="${x + 36}" y1="1700" x2="${x + 36}" y2="1520" stroke="#8a5a2a" stroke-width="8"/><circle cx="${x + 36}" cy="1508" r="14" fill="none" stroke="${ORO}" stroke-width="6"/></g>`; });
    // flechas de batalla (crecen)
    const flecha = (d, lon, c = '#c9302c') => `<path d="${d}" fill="none" stroke="#2a1608" stroke-width="22" stroke-linecap="round" stroke-dasharray="${lon * 1}" stroke-dashoffset="${(lon * (1 - u)).toFixed(0)}" opacity=".5"/><path d="${d}" fill="none" stroke="${c}" stroke-width="13" stroke-linecap="round" stroke-dasharray="40 20"  pathLength="1" style="stroke-dasharray:${(0.03).toFixed(3)} ${(0.015).toFixed(3)}"/>`;
    const trazoFl = (d, k) => `<path d="${d}" fill="none" stroke="#c9302c" stroke-width="16" stroke-linecap="round" pathLength="1" stroke-dasharray="${(k * 1).toFixed(3)} 1"/><path d="${d}" fill="none" stroke="${T}" stroke-width="5" stroke-linecap="round" pathLength="1" stroke-dasharray="${(k * 1).toFixed(3)} 1" opacity=".6"/>`;
    s += trazoFl('M1250 900 Q1700 760 2160 880', u) + trazoFl('M2200 1000 Q1700 1160 1200 1020', u2) + trazoFl('M1300 1260 Q1700 1180 2100 1260', u * 0.9);
    if (u > 0.95) s += `<path d="M2120 840 L2190 884 L2100 920 Z" fill="#c9302c" stroke="${T}" stroke-width="6"/>`;
    if (u2 > 0.95) s += `<path d="M1240 988 L1170 1024 L1250 1060 Z" fill="#c9302c" stroke="${T}" stroke-width="6"/>`;
    // espadas cruzadas en el centro
    s += `<g transform="translate(1700 1000)" stroke="${T}" stroke-width="7" stroke-linejoin="round" opacity="${0.4 + 0.6 * u}"><path d="M-110 -110 L110 110" stroke-width="22"/><path d="M110 -110 L-110 110" stroke-width="22"/><path d="M-110 -110 L110 110" stroke="#cfd4da" stroke-width="10"/><path d="M110 -110 L-110 110" stroke="#cfd4da" stroke-width="10"/></g>`;
    // rótulos en cintas
    const cinta = (x, y, txt, c) => `<g stroke="${T}" stroke-width="8" stroke-linejoin="round"><path d="M${x - 280} ${y - 50} L${x + 280} ${y - 50} L${x + 330} ${y} L${x + 280} ${y + 50} L${x - 280} ${y + 50} L${x - 330} ${y} Z" fill="${c}"/><text x="${x}" y="${y + 24}" text-anchor="middle" font-family="Georgia, serif" font-weight="900" font-size="76" fill="#fbf4dc" stroke-width="2">${txt}</text></g>`;
    s += cinta(880, 400, 'BEVELLE', '#8a3a2a') + cinta(2520, 400, 'ZANARKAND', '#2a5a8a');
    // rosa de los vientos, barco y monstruo marino
    s += `<g transform="translate(1700 1580)" stroke="${T}" stroke-width="6" stroke-linejoin="round"><circle r="90" fill="#f2e4b8"/><path d="M0 -150 L24 -24 L150 0 L24 24 L0 150 L-24 24 L-150 0 L-24 -24 Z" fill="#c9302c"/><path d="M0 -90 L12 -12 L90 0 L12 12 L0 90 L-12 12 L-90 0 L-12 -12 Z" fill="#fff"/></g>
      <g stroke="${T}" stroke-width="6" stroke-linejoin="round" transform="translate(1700 620)"><path d="M-70 40 L70 40 L40 90 L-40 90 Z" fill="#8a5a2a"/><path d="M0 40 L0 -80 M0 -70 L60 20 L0 20 Z" fill="#f4f0e2"/><path d="M-200 150 q40 -60 90 0 q40 -60 90 0" fill="none" stroke="#2a4a5a" stroke-width="12"/></g>`;
    return s;
  };
  return texturizar(lugar('mapa', fondo, medio, () => '', { bevelle: { x: 880, y: 1200, capa: 'medio' }, zanarkand: { x: 2560, y: 1200, capa: 'medio' }, batalla: { x: 1700, y: 1000, capa: 'medio' }, flechas: { x: 1700, y: 960, capa: 'medio' } }), {
    fondo: () => manchas({ x: -300, y: -300, w: ANCHO + 600, h: ALTO + 600 }, { n: 40, op: 0.4, tam: 300, semilla: 61, claras: 0.3 }),
    medio: () => manchas({ x: 120, y: 100, w: ANCHO - 240, h: ALTO - 200 }, { n: 60, op: 0.3, tam: 200, semilla: 62, claras: 0.2 }) + trazos({ x: 200, y: 200, w: ANCHO - 400, h: ALTO - 400 }, { n: 200, op: 0.12, largo: 90, ang: -30, ancho: 6, semilla: 63, color: '#5a3a1a', varia: 90 }),
  });
}

// ======================= ZANARKAND (escenas 4 y fondo del sueño) =======================
export function zanarkand(op = {}) {
  const fuego = !!op.llamas;
  const fondo = (luz, t) => (fuego
    ? cielo('cZan', [[0, '#2a0a10'], [0.5, '#8a2a1a'], [1, '#e8782a']], 1450) : cielo('cZan2', [[0, '#080a24'], [0.6, '#1c2a5a'], [1, '#4a6aa8']], 1450))
    + (fuego ? '' : estrellas(80, 7, t, 700, '#e8f0ff')) + nubes(71, 6, 250, 800, fuego ? '#3a1a1a' : '#26366a', 0.6, t, 9)
    + montes(1150, 220, fuego ? '#3a1a22' : '#1c2850', 72) + niebla(1250, 260, { op: 0.4, t, vel: 10 });
  const edificio = (x, y, w, h, c, t, fuegoI) => `<g stroke="${T}" stroke-width="7" stroke-linejoin="round"><rect x="${x - w / 2}" y="${y - h}" width="${w}" height="${h}" fill="${c}"/>
    ${[0, 1, 2, 3].map((r) => [0, 1].map((q) => `<rect x="${x - w * 0.32 + q * w * 0.4}" y="${y - h * 0.85 + r * h * 0.2}" width="${w * 0.2}" height="${h * 0.1}" fill="${fuego ? (((r + q + fuegoI) % 3) ? '#2a1a1a' : '#ffb050') : '#ffe9a0'}"/>`).join('')).join('')}</g>`;
  const medio = (luz, t) => {
    let s = `<rect x="-300" y="1380" width="${ANCHO + 600}" height="800" fill="${fuego ? '#3a2a2a' : '#4a5a7a'}" stroke="${T}" stroke-width="8"/>`;
    const az = azarFijo(80);
    for (let i = 0; i < 9; i++) s += edificio(160 + i * 400, 1400, 190 + az() * 80, 360 + az() * 260, fuego ? '#5a3a40' : '#6a7aa8', t, i);
    [450, 1150, 1700, 2250, 2950].forEach((x, i) => { s += torreLuz(x, 1400, 600 + (i % 2) * 220, t, fuego ? '#ffb070' : '#bfe8ff'); });
    s += `<path d="M300 1100 Q1000 900 1700 1000 Q2400 900 3100 1100" fill="none" stroke="${T}" stroke-width="30" opacity=".9"/><path d="M300 1100 Q1000 900 1700 1000 Q2400 900 3100 1100" fill="none" stroke="#c8d8f0" stroke-width="14"/>`;
    if (fuego) {
      for (let i = 0; i < 12; i++) { const x = 220 + i * 275 + (i % 3) * 30, y = 1180 + (i % 4) * 60, ll = 1 + 0.2 * Math.sin(t * 11 + i * 2) + 0.1 * Math.sin(t * 23 + i);
        s += `<g stroke="${T}" stroke-width="7" stroke-linejoin="round"><path transform="translate(${x} ${y}) scale(${(1.3 + (i % 3) * 0.5) * ll})" d="M0 -190 Q-90 -80 -40 0 L40 0 Q90 -80 0 -190 Z" fill="#ff7a22"/><path transform="translate(${x} ${y}) scale(${(0.8 + (i % 3) * 0.3) * ll})" d="M0 -170 Q-50 -70 0 0 Q50 -70 0 -170 Z" fill="#ffe27a" stroke="none"/></g>` + resplandor(x, y - 120, 260, { color: '#ff8a2a', op: 0.4, t }); }
      for (let i = 0; i < 5; i++) s += humo(300 + i * 750, 1250, t + i * 0.7, { n: 6, alto: 900, color: '#1c1416', op: 0.5, tam: 80 });
      const az2 = azarFijo(90); for (let i = 0; i < 40; i++) { const u = (t * 0.4 + az2()) % 1; s += `<circle cx="${(az2() * ANCHO + Math.sin(u * 9) * 40).toFixed(0)}" cy="${(1500 - u * 1300).toFixed(0)}" r="${(3 + az2() * 4).toFixed(1)}" fill="#ffb050" opacity="${(1 - u).toFixed(2)}"/>`; }
    }
    return s;
  };
  const frente = (luz, t) => `<g stroke="${T}" stroke-width="10" stroke-linejoin="round"><path d="M-100 1960 L-40 1640 L120 1600 L200 1960 Z" fill="${fuego ? '#2a1c1c' : '#2a3254'}"/><path d="M3150 1960 L3250 1700 L3400 1660 L3520 1960 Z" fill="${fuego ? '#2a1c1c' : '#2a3254'}"/><path d="M2900 1960 L2950 1860 L3080 1840 L3120 1960 Z" fill="${fuego ? '#3a2828' : '#3a4670'}"/></g>`;
  return texturizar(lugar(fuego ? 'zanarkandFuego' : 'zanarkand', fondo, medio, frente, { ciudad: { x: 1700, y: 1050, capa: 'medio' }, calle: { x: 1700, y: 1700, capa: 'medio' }, torres: { x: 1700, y: 800, capa: 'medio' } },
    fuego ? [{ x: 1100, y: 1300, r: 800, capa: 'medio' }, { x: 2400, y: 1300, r: 800, capa: 'medio' }] : []), {
    fondo: () => manchas({ x: -300, y: -300, w: ANCHO + 600, h: 1400 }, { n: 36, op: 0.32, tam: 300, semilla: 81, claras: fuego ? 0.5 : 0.25 }),
    medio: () => manchas({ x: -300, y: 1380, w: ANCHO + 600, h: 700 }, { n: 36, op: 0.32, tam: 220, semilla: 82 }) + trazos({ x: -300, y: 1390, w: ANCHO + 600, h: 600 }, { n: 200, op: 0.22, largo: 70, ang: 2, ancho: 7, semilla: 83, color: '#0e1020', varia: 20 }) + piedras({ x: -300, y: 1440, w: ANCHO + 600, h: 480 }, { n: 24, semilla: 84, color: fuego ? '#5a4848' : '#7a86a8' }),
    frente: () => manchas({ x: -300, y: 1500, w: ANCHO + 600, h: 500 }, { n: 12, op: 0.5, tam: 200, semilla: 85, claras: 0 }),
  });
}

// ======================= PLAZA DEL SUEÑO (escena 6) =======================
const figuraLuz = (x, y, s, u, t) => `<g transform="translate(${x} ${y}) scale(${s})" opacity="${u.toFixed(2)}">
  <circle cx="0" cy="-250" r="${260 + Math.sin(t * 3 + x) * 14}" fill="url(#gLuz)" opacity=".75"/>
  <g stroke="${T}" stroke-width="${7 / s}" stroke-linejoin="round"><path d="M-70 0 L-50 -240 L50 -240 L70 0 Z" fill="#dff6ff"/><circle cx="0" cy="-300" r="62" fill="#f4fcff"/><path d="M-66 -306 Q0 -400 66 -306 Q40 -330 0 -334 Q-40 -330 -66 -306 Z" fill="#9ff3fb"/>
  <path d="M-50 -230 L-120 -330 M50 -230 L120 -330" stroke="#dff6ff" stroke-width="${22 / s}" stroke-linecap="round"/></g>
  <path d="M-30 -180 L0 -90 L30 -180" fill="none" stroke="#7bd8f0" stroke-width="${6 / s}"/></g>`;
export function plaza(op = {}) {
  const d0 = op.desde ?? 0;
  const fondo = (luz, t) => {
    const u = clamp((t - d0 - 2.2) / 2.4, 0, 1);
    return cielo('cPlaza', [[0, '#0a0828'], [0.55, '#2a1a5a'], [1, '#5a4a9a']], 1450) + estrellas(90, 9, t, 800, '#f0e8ff')
      + `<g opacity="${(0.3 + 0.5 * u).toFixed(2)}"><path d="M-200 500 Q700 250 1700 480 Q2700 700 3600 380 L3600 760 Q2700 1000 1700 780 Q700 580 -200 820 Z" fill="#6ae0d0" opacity=".25"/><path d="M-200 700 Q900 520 1700 700 Q2500 880 3600 620 L3600 860 Q2500 1100 1700 940 Q900 780 -200 960 Z" fill="#b080ff" opacity=".22"/></g>`
      + montes(1200, 200, '#1a1840', 91) + niebla(1280, 240, { op: 0.4, t, vel: 10 });
  };
  const ciudadFlot = (t, u) => {
    const bob = Math.sin(t * 1.3) * 18, x = 1700, y = 470 + bob - (1 - u) * 260;
    let s = `<g opacity="${u.toFixed(2)}"><circle cx="${x}" cy="${y - 120}" r="700" fill="url(#gLuz)" opacity=".6"/><g stroke="${T}" stroke-width="9" stroke-linejoin="round">
      <path d="M${x - 480} ${y + 40} Q${x - 380} ${y + 360} ${x} ${y + 520} Q${x + 380} ${y + 360} ${x + 480} ${y + 40} Z" fill="#6a6a7e"/>
      <path d="M${x - 260} ${y + 120} L${x - 200} ${y + 300} M${x + 200} ${y + 140} L${x + 130} ${y + 330} M${x} ${y + 200} L${x - 30} ${y + 420}" fill="none" stroke="#4a4a5e" stroke-width="8"/>
      <rect x="${x - 500}" y="${y}" width="1000" height="60" fill="#8a8aa0"/></g>`;
    [-380, -250, -120, 0, 130, 260, 390].forEach((dx, i) => { const h = 150 + ((i * 53) % 130); s += `<g stroke="${T}" stroke-width="6"><rect x="${x + dx - 40}" y="${y - h}" width="80" height="${h}" fill="${i % 2 ? '#e8f0ff' : '#cfe0f8'}"/><rect x="${x + dx - 14}" y="${y - h + 30}" width="28" height="30" fill="#ffe9a0"/></g>`; });
    s += torreLuz(x - 150, y, 420, t) + torreLuz(x + 180, y, 520, t) + torreLuz(x, y, 600, t);
    return s + `</g>`;
  };
  const medio = (luz, t) => {
    let s = `<defs><radialGradient id="gLuz"><stop offset="0" stop-color="#e8fbff" stop-opacity="1"/><stop offset="1" stop-color="#9ff3fb" stop-opacity="0"/></radialGradient></defs>
      <rect x="-300" y="1380" width="${ANCHO + 600}" height="800" fill="#3a3a5e" stroke="${T}" stroke-width="8"/>
      <path d="M200 1500 Q1700 1380 3200 1500 L3300 1700 Q1700 1560 100 1700 Z" fill="#4a4a74" stroke="${T}" stroke-width="7"/>`;
    s += ciudadFlot(t, clamp((t - d0 - 2.2) / 2.4, 0, 1));
    const pos = [[300, 1480, 1], [620, 1560, 1.15], [960, 1500, 1], [1260, 1580, 1.2], [2140, 1580, 1.2], [2440, 1500, 1], [2780, 1560, 1.15], [3100, 1480, 1], [500, 1700, 1.4], [2900, 1700, 1.4]];
    pos.forEach(([x, y, e], i) => { const u = clamp((t - d0 - 0.6 - i * 0.18) / 0.6, 0, 1); if (u > 0) s += figuraLuz(x, y, e * 0.82, u, t); });
    return s + resplandor(1700, 1500, 900, { color: '#9ff3fb', op: 0.25 * clamp((t - d0) / 2, 0, 1), t });
  };
  return texturizar(lugar('plaza', fondo, medio, () => `<g stroke="${T}" stroke-width="10" stroke-linejoin="round"><path d="M-100 1960 L-40 1620 L140 1590 L240 1960 Z" fill="#26264a"/><path d="M3150 1960 L3240 1650 L3420 1620 L3520 1960 Z" fill="#26264a"/></g>`,
    { izq: { x: 700, y: 1500, capa: 'medio' }, der: { x: 2700, y: 1500, capa: 'medio' }, ciudad: { x: 1700, y: 520, capa: 'medio' }, estatuas: { x: 1700, y: 1450, capa: 'medio' }, centro: { x: 1700, y: 1650, capa: 'medio' } }, [{ x: 1700, y: 1450, r: 800, capa: 'medio' }]), {
    fondo: () => manchas({ x: -300, y: -300, w: ANCHO + 600, h: 1400 }, { n: 34, op: 0.3, tam: 300, semilla: 95, claras: 0.35 }),
    medio: (luz, t) => manchas({ x: -300, y: 1380, w: ANCHO + 600, h: 700 }, { n: 34, op: 0.3, tam: 220, semilla: 96 }) + trazos({ x: -300, y: 1390, w: ANCHO + 600, h: 600 }, { n: 180, op: 0.2, largo: 80, ang: 2, ancho: 7, semilla: 97, color: '#0e1020', varia: 20 })
      + piedras({ x: -300, y: 1450, w: ANCHO + 600, h: 470 }, { n: 22, semilla: 98, color: '#6a6a90' }) + polvo({ x: 600, y: 600, w: 2200, h: 1200 }, t, { n: 50, op: 0.7, semilla: 99 }),
  });
}

// ======================= ABISMO (escenas 7 y 8) =======================
export function abismo(op = {}) {
  const d0 = op.desde ?? 0, ojos = op.ojos ?? 'rojos';
  const fondo = (luz, t) => {
    let s = cielo('cAb', [[0, '#04020a'], [0.6, '#160a26'], [1, '#2a1038']], 1500) + estrellas(50, 13, t, 900, '#c8a8ff');
    for (let i = 0; i < 6; i++) s += `<ellipse cx="1700" cy="820" rx="${500 + i * 230}" ry="${160 + i * 70}" fill="none" stroke="#7b4dff" stroke-width="${6 + i}" opacity="${0.22 - i * 0.025}" stroke-dasharray="${60 + i * 30} ${40 + i * 20}" stroke-dashoffset="${(t * (40 + i * 12) * (i % 2 ? -1 : 1)).toFixed(0)}"/>`;
    return s + nubes(101, 6, 300, 1000, '#20103a', 0.7, t, 12);
  };
  const medio = (luz, t) => {
    const f = clamp((t - d0) / 3.2, 0, 1), forma = f * f * (3 - 2 * f);
    let s = `<ellipse cx="1700" cy="1660" rx="1500" ry="240" fill="#0c0618" stroke="${T}" stroke-width="9"/>
      <ellipse cx="1700" cy="1660" rx="1100" ry="170" fill="none" stroke="#7b4dff" stroke-width="10" opacity="${0.4 + 0.3 * Math.sin(t * 2)}"/>
      <ellipse cx="1700" cy="1660" rx="700" ry="105" fill="none" stroke="#9f7aff" stroke-width="7" opacity=".5"/>`;
    for (let i = 0; i < 10; i++) { const a = i / 10 * 6.283; s += `<path d="M${(1700 + Math.cos(a) * 1100).toFixed(0)} ${(1660 + Math.sin(a) * 170).toFixed(0)} l${(Math.cos(a) * 60).toFixed(0)} ${(Math.sin(a) * 10).toFixed(0)}" stroke="#c8a8ff" stroke-width="16" stroke-linecap="round" opacity=".6"/>`; }
    // trozos de piedra que giran y se juntan
    for (let i = 0; i < 16; i++) {
      const a = i * 0.9 + t * 0.6, r = (1 - forma) * (700 + (i % 4) * 160) + 60, x = 1700 + Math.cos(a) * r * 1.4, y = 1250 - (i % 5) * 150 + Math.sin(a) * r * 0.3 - forma * 100 * (i % 3);
      if (forma < 0.98) s += `<path transform="translate(${x.toFixed(0)} ${y.toFixed(0)}) rotate(${(i * 40 + t * 50).toFixed(0)})" d="M-40 -10 L-10 -50 L40 -20 L20 40 L-30 30 Z" fill="#6b6a76" stroke="${T}" stroke-width="7" opacity="${(1 - forma * forma).toFixed(2)}"/>`;
    }
    s += criatura(1700, 1680, 1.35, { t, forma, ojos });
    return s + resplandor(1700, 1000, 700, { color: ojos === 'rojos' ? '#ff2a2a' : '#7b4dff', op: 0.18 + 0.1 * forma, t });
  };
  const frente = (luz, t) => humo(300, 1960, t, { n: 7, alto: 700, color: '#0a0610', op: 0.8, tam: 170 }) + humo(3100, 1960, t + 1.2, { n: 7, alto: 700, color: '#0a0610', op: 0.8, tam: 170 });
  return texturizar(lugar('abismo', fondo, medio, frente, { criatura: { x: 1700, y: 1000, capa: 'medio' }, cabeza: { x: 1700, y: 690, capa: 'medio' }, ojos: { x: 1700, y: 700, capa: 'medio' }, pecho: { x: 1700, y: 1150, capa: 'medio' }, pies: { x: 1700, y: 1680, capa: 'medio' } },
    [{ x: 1700, y: 1000, r: 800, capa: 'medio' }]), {
    fondo: () => manchas({ x: -300, y: -300, w: ANCHO + 600, h: 1500 }, { n: 34, op: 0.4, tam: 300, semilla: 105, claras: 0.15 }),
    medio: () => manchas({ x: -300, y: 1400, w: ANCHO + 600, h: 600 }, { n: 24, op: 0.4, tam: 220, semilla: 106, claras: 0.1 }) + trazos({ x: 300, y: 1500, w: 2800, h: 330 }, { n: 80, op: 0.3, largo: 130, ang: 4, ancho: 7, semilla: 107, color: '#000', varia: 30 }),
  });
}

// ======================= COSTA (escena 9) =======================
export function costa(op = {}) {
  const fondo = (luz, t) => cielo('cCosta', [[0, '#1a0c14'], [0.5, '#6a2a2a'], [1, '#d8783a']], 1250) + nubes(111, 7, 250, 800, '#2a1418', 0.7, t, 14)
    + criatura(950, 1330, 1.3, { t, humoOp: 0.5 }) + montes(1220, 160, '#2a1a22', 112) + estrellas(0, 1, t, 1);
  const medio = (luz, t) => {
    let s = `<rect x="-300" y="1260" width="1700" height="900" fill="#2a4a5a" stroke="${T}" stroke-width="8"/>`;
    for (let r = 0; r < 9; r++) { const y = 1300 + r * 62, w = 180 + r * 26, off = (t * (40 + r * 8)) % (w * 2); let d = `M${-300 - off} ${y}`; for (let x = -300 - off; x < 1600; x += w) d += ` q${w / 2} ${-(14 + r * 4)} ${w} 0`; s += `<path d="${d}" fill="none" stroke="${r % 2 ? '#8ab0c0' : '#c8e0e8'}" stroke-width="${6 + r}" stroke-linecap="round" opacity=".6"/>`; }
    s += `<path d="M1300 1300 Q1500 1260 1700 1330 L3700 1330 L3700 2100 L1200 2100 Z" fill="#6a5a3a" stroke="${T}" stroke-width="9"/><path d="M1180 1500 Q1400 1380 1700 1360 L1760 1400 Q1500 1450 1300 1700 Z" fill="#e8e0c8" opacity=".6"/>`;
    [[1900, 1560, 330, 240], [2400, 1500, 300, 220], [2900, 1580, 360, 260], [3300, 1520, 300, 230]].forEach(([x, y, w, h], i) => {
      s += casita(x, y, w, h, { techo: '#4a2a1a', pared: '#8a6a52', luzOn: false, t });
      const ll = 1 + 0.2 * Math.sin(t * 11 + i * 2);
      s += `<g stroke="${T}" stroke-width="7" stroke-linejoin="round"><path transform="translate(${x} ${y - h - h * 0.3}) scale(${(1.5 + (i % 2) * 0.4) * ll})" d="M0 -190 Q-90 -80 -40 0 L40 0 Q90 -80 0 -190 Z" fill="#ff7a22"/><path transform="translate(${x} ${y - h - h * 0.3}) scale(${(0.9 + (i % 2) * 0.2) * ll})" d="M0 -170 Q-50 -70 0 0 Q50 -70 0 -170 Z" fill="#ffe27a" stroke="none"/></g>`
        + resplandor(x, y - h, 330, { color: '#ff8a2a', op: 0.45, t }) + humo(x, y - h - 200, t + i, { n: 6, alto: 800, color: '#1c1416', op: 0.55, tam: 70 });
    });
    s += `<g stroke="${T}" stroke-width="9" stroke-linejoin="round"><path d="M1500 1420 L1700 1440 L1620 1520 Z" fill="#7a4a2a"/><path d="M1560 1420 L1560 1290 M1560 1300 L1650 1400 L1560 1400 Z" fill="#c8b890"/></g>`;
    return s + resplandor(2800, 1450, 900, { color: '#ff7a2a', op: 0.25, t });
  };
  return texturizar(lugar('costa', fondo, medio, () => `<g stroke="${T}" stroke-width="10"><path d="M-100 1960 L100 1700 L360 1680 L420 1960 Z" fill="#241a1c"/></g>` + humo(2000, 1990, 3, { n: 5, alto: 500, color: '#10080a', op: 0.5, tam: 140 }),
    { criatura: { x: 900, y: 700, capa: 'fondo' }, mar: { x: 700, y: 1600, capa: 'medio' }, pueblo: { x: 2700, y: 1400, capa: 'medio' }, incendio: { x: 2800, y: 1200, capa: 'medio' } }, [{ x: 2800, y: 1300, r: 900, capa: 'medio' }]), {
    fondo: () => manchas({ x: -300, y: -300, w: ANCHO + 600, h: 1500 }, { n: 34, op: 0.34, tam: 300, semilla: 115, claras: 0.3 }),
    medio: () => manchas({ x: 1200, y: 1330, w: 2400, h: 700 }, { n: 28, op: 0.34, tam: 200, semilla: 116 }) + trazos({ x: 1300, y: 1340, w: 2300, h: 600 }, { n: 160, op: 0.26, largo: 40, ang: -80, ancho: 6, semilla: 117, color: '#2a1608' }) + piedras({ x: 1300, y: 1420, w: 2300, h: 500 }, { n: 20, semilla: 118, color: '#7a6a5a' }),
  });
}

// ======================= TEMPLO DE YEVON (escena 9 y CTA) =======================
export const templo = (() => {
  const fondo = (luz, t) => `<rect x="-300" y="-300" width="${ANCHO + 600}" height="2300" fill="#2a2030"/>
    <g stroke="${T}" stroke-width="9" stroke-linejoin="round"><path d="M1200 1300 L1200 560 Q1700 120 2200 560 L2200 1300 Z" fill="#12101e"/><path d="M1260 1300 L1260 580 Q1700 200 2140 580 L2140 1300 Z" fill="#3a2a5a"/>
    <path d="M1700 260 L1700 1300 M1260 700 L2140 700 M1400 440 L1400 1300 M2000 440 L2000 1300" stroke="#12101e" stroke-width="12" fill="none"/>
    <path d="M1275 820 L1685 820 L1685 1300 L1275 1300 Z M1715 820 L2125 820 L2125 1300 L1715 1300 Z" fill="#6a4a9a" opacity=".5" stroke="none"/></g>`
    + `<g stroke="${T}" stroke-width="9">${[-60, 420, 3000, 3480].map((x) => `<rect x="${x}" y="-100" width="170" height="1650" fill="#6a5a6a"/><rect x="${x - 30}" y="-100" width="230" height="80" fill="${ORO}"/><rect x="${x - 30}" y="1470" width="230" height="80" fill="#8a7a8a"/>`).join('')}</g>`
    + rayos(1300, 300, { n: 4, ang: 8, largo: 1500, ancho: 190, sep: 250, color: '#c8a8ff', op: 0.2, t });
  const medio = (luz, t) => {
    let s = `<rect x="-300" y="1500" width="${ANCHO + 600}" height="700" fill="#4a3a4a" stroke="${T}" stroke-width="8"/>`;
    for (let i = 0; i < 9; i++) s += `<path d="M${-300 + i * 480} 1500 L${-500 + i * 560} 2100" stroke="${T}" stroke-width="5" opacity=".35"/>`;
    s += `<g stroke="${T}" stroke-width="9" stroke-linejoin="round"><rect x="1360" y="1380" width="680" height="130" fill="#7a6a7a"/><rect x="1420" y="1300" width="560" height="100" fill="#8a7a8a"/><rect x="1330" y="1500" width="740" height="60" fill="#6a5a6a"/></g>`;
    s += `<circle cx="1700" cy="860" r="240" fill="#12101e" stroke="${T}" stroke-width="10" opacity=".001"/>` + simboloYevon(1700, 1010, 190, { color: ORO, fondo: '#2a1a3a' }) + resplandor(1700, 1010, 420, { color: '#ffd27a', op: 0.3, t });
    s += [820, 2580].map((x) => `<g stroke="${T}" stroke-width="8" stroke-linejoin="round"><line x1="${x}" y1="300" x2="${x}" y2="380" stroke-width="10"/><path d="M${x - 110} 380 L${x + 110} 380 L${x + 90} 1000 L${x} 1060 L${x - 90} 1000 Z" fill="#8a2a3a"/></g>${simboloYevon(x, 640, 52, { color: '#f4f0e2' })}`).join('');
    [[1250, 1560], [2150, 1560], [1000, 1420], [2400, 1420], [560, 1540], [2840, 1540]].forEach(([x, y], i) => { s += antorcha(x, y, t + i, 200 + (i % 2) * 40) + resplandor(x, y - 230, 240, { color: '#ffb050', op: 0.35, t: t + i }); });
    for (let f = 0; f < 3; f++) for (const lado of [-1, 1]) s += `<g stroke="${T}" stroke-width="8" stroke-linejoin="round"><rect x="${1700 + lado * (420 + f * 150) - 230}" y="${1700 + f * 90}" width="460" height="46" rx="10" fill="#6a4a2a"/><rect x="${1700 + lado * (420 + f * 150) - 210}" y="${1746 + f * 90}" width="30" height="80" fill="#4a3018"/><rect x="${1700 + lado * (420 + f * 150) + 180}" y="${1746 + f * 90}" width="30" height="80" fill="#4a3018"/></g>`;
    return s + humo(1700, 1300, t, { n: 6, alto: 800, color: '#d8c8e8', op: 0.25, tam: 60 });
  };
  const frente = () => `<g stroke="${T}" stroke-width="10"><rect x="-120" y="-100" width="200" height="2200" fill="#3a2e3a"/><rect x="3320" y="-100" width="200" height="2200" fill="#3a2e3a"/></g>`;
  return texturizar(lugar('templo', fondo, medio, frente, { simbolo: { x: 1700, y: 1010, capa: 'medio' }, altar: { x: 1700, y: 1350, capa: 'medio' }, bancos: { x: 1700, y: 1800, capa: 'medio' }, puerta: { x: 1700, y: 1800, capa: 'medio' } },
    [{ x: 1700, y: 1010, r: 500, capa: 'medio' }]), {
    fondo: () => manchas({ x: -300, y: -300, w: ANCHO + 600, h: 1900 }, { n: 40, op: 0.3, tam: 280, semilla: 125, claras: 0.2 }) + vetas({ x: -60, y: -100, w: 170, h: 1650 }, { n: 6, op: 0.4, color: '#1a1020', vertical: true, semilla: 126 }) + vetas({ x: 3000, y: -100, w: 170, h: 1650 }, { n: 6, op: 0.4, color: '#1a1020', vertical: true, semilla: 127 }),
    medio: (luz, t) => manchas({ x: -300, y: 1500, w: ANCHO + 600, h: 700 }, { n: 28, op: 0.3, tam: 220, semilla: 128 }) + polvo({ x: 1000, y: 500, w: 1400, h: 1000 }, t, { n: 40, op: 0.7, semilla: 129 }),
  });
})();

// ======================= LLANURA EN RUINAS (escena 11) =======================
export function llanura(op = {}) {
  const caeEn = op.caeEn ?? 3, vuelveEn = op.vuelveEn ?? 6;
  const fondo = (luz, t) => cielo('cLl', [[0, '#1a1030'], [0.55, '#6a3a5a'], [1, '#e8a070']], 1400) + estrellas(40, 17, t, 500, '#f0e8ff') + nubes(131, 6, 300, 900, '#3a2040', 0.6, t, 10) + montes(1180, 200, '#33243e', 132) + niebla(1250, 240, { op: 0.4, t, vel: 10 });
  const medio = (luz, t) => {
    let s = `<rect x="-300" y="1380" width="${ANCHO + 600}" height="800" fill="#5a4a46" stroke="${T}" stroke-width="8"/>`;
    [[300, 1480, 90, 420, 0], [700, 1440, 110, 300, 12], [2750, 1450, 100, 380, -8], [3150, 1500, 90, 260, 15], [2300, 1420, 80, 200, -20]].forEach(([x, y, w, h, r]) => {
      s += `<g transform="rotate(${r} ${x} ${y})" stroke="${T}" stroke-width="8" stroke-linejoin="round"><rect x="${x - w / 2}" y="${y - h}" width="${w}" height="${h}" fill="#9a8a8a"/><path d="M${x - w / 2 - 10} ${y - h} L${x + w / 2 + 10} ${y - h} L${x + w / 2} ${y - h - 40} L${x - w / 2} ${y - h - 40} Z" fill="#b0a0a0"/><path d="M${x - w / 6} ${y - h} l-20 120 M${x + w / 6} ${y - h + 40} l14 90" stroke="#4a3a3a" stroke-width="6" fill="none"/></g>`;
    });
    const d = clamp((t - caeEn) / 0.9, 0, 1), caida = (t < vuelveEn) ? d * d : 0;
    const forma = t < vuelveEn ? 1 : clamp((t - vuelveEn) / 2.2, 0, 1);
    const ojos = (t > caeEn + 0.5 && t < vuelveEn + 1.2) ? 'apagados' : 'rojos';
    s += criatura(1700, 1620, 1.25, { t, forma: t >= vuelveEn ? forma : 1, ojos, caida });
    const flash = clamp(1 - Math.abs(t - caeEn) / 0.5, 0, 1) + clamp(1 - Math.abs(t - vuelveEn) / 0.6, 0, 1) * 0.6;
    s += `<circle cx="1700" cy="1100" r="${900 + flash * 400}" fill="url(#tx_cla)" opacity="${(flash * 0.9).toFixed(2)}"/>`;
    if (t > caeEn && t < vuelveEn) s += `<circle cx="1700" cy="1300" r="${140 + 30 * Math.sin(t * 6)}" fill="url(#tx_cla)" opacity=".8"/>`;
    return s;
  };
  return texturizar(lugar('llanura', fondo, medio, () => `<g stroke="${T}" stroke-width="10"><path d="M-100 1960 L-60 1720 L180 1680 L260 1960 Z" fill="#2a1e24"/><path d="M3200 1960 L3280 1740 L3500 1700 L3560 1960 Z" fill="#2a1e24"/></g>`,
    { criatura: { x: 1700, y: 1000, capa: 'medio' }, cabeza: { x: 1700, y: 620, capa: 'medio' }, luz: { x: 1700, y: 1300, capa: 'medio' }, suelo: { x: 900, y: 1700, capa: 'medio' } }), {
    fondo: () => manchas({ x: -300, y: -300, w: ANCHO + 600, h: 1400 }, { n: 34, op: 0.34, tam: 300, semilla: 135, claras: 0.3 }),
    medio: () => manchas({ x: -300, y: 1380, w: ANCHO + 600, h: 700 }, { n: 34, op: 0.34, tam: 220, semilla: 136 }) + trazos({ x: -300, y: 1390, w: ANCHO + 600, h: 600 }, { n: 200, op: 0.26, largo: 40, ang: -80, ancho: 6, semilla: 137, color: '#2a1608' }) + hierba(-300, ANCHO + 300, 1400, { semilla: 138, alto: 36, color: '#4a4a2a', claro: '#6a6a3a' }) + piedras({ x: -300, y: 1450, w: ANCHO + 600, h: 470 }, { n: 22, semilla: 139, color: '#7a6a62' }),
  });
}
