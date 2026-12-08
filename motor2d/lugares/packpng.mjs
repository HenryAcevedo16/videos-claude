// LUGARES del Short de pack.png. Todo es de diseño propio: un paisaje de bloques inventado por nosotros
// (NO es la imagen pack.png ni usa texturas ni logo de Minecraft).
//   mundo(op)   → paisaje de bloques de día; op.pistasDesde = segundo en que se marcan nubes y cascada
//   lista       → lista de servidores inventada con nuestra foto repetida
//   calendario(op) → pared con calendario; op.meses = [desde, hasta] pasa 8 meses; si no, muestra 2010
//   huerto(op)  → una semilla brota en un bloque y salen números sin fin
//   sala        → cuarto con muchas computadoras encendidas
//   pantalla(op) → monitor gigante; op.modo 'contador' | 'barra' | 'numero', op.desde/op.hasta
import { T, azarFijo, clamp } from '../util.mjs';
import { texturizar, trazos, vetas, resplandor, polvo, pajaros, rayos } from '../textura.mjs';

const ANCHO = 3400, ALTO = 1920;
export const SEMILLA = '3257840388504953787';

const lugar = (nombre, fondo, medio, frente, marcas, brillos = [], cieloLejano = null) => ({
  nombre, ancho: ANCHO, alto: ALTO, suelo: 1600,
  capas: [...(cieloLejano ? [{ nombre: 'cielo', p: 0.1, dibujar: cieloLejano }] : []), { nombre: 'fondo', p: 0.4, dibujar: fondo }, { nombre: 'medio', p: 1, dibujar: medio }, { nombre: 'personajes', p: 1 }, { nombre: 'frente', p: 1.5, dibujar: frente }],
  marcas: { todo: { x: 1700, y: 1000, capa: 'medio' }, ...marcas }, brillos,
});
const txt = (x, y, s, tam, color = '#fff', borde = 12) => `<text x="${x}" y="${y}" text-anchor="middle" font-family="Arial Black, Arial" font-weight="900" font-size="${tam}" fill="${color}" stroke="${T}" stroke-width="${borde}" paint-order="stroke">${s}</text>`;
const r = (v) => Math.round(v);

// ---------- piezas de bloques ----------
const CUBO = {
  pasto: ['#6cc04a', '#9a6a40', '#4a9a30'], tierra: ['#a8764a', '#9a6a40', '#7a5030'], arena: ['#f0dc9a', '#e0c880', '#c8ac60'],
  piedra: ['#a8a8b0', '#90909a', '#70707a'], hoja: ['#4aa83a', '#3a8a30', '#2a6a22'], tronco: ['#9a7448', '#7a5634', '#5a3c22'],
};
// cubo visto de frente con tapa: la tapa clara da volumen
function cubo(x, y, l, tipo, borde = 5) {
  const [tapa, cara, mota] = CUBO[tipo];
  return `<g stroke="${T}" stroke-width="${borde}" stroke-linejoin="round"><rect x="${x}" y="${y}" width="${l}" height="${l}" fill="${cara}"/>
    ${tipo === 'pasto' ? `<path d="M${x} ${y} h${l} v${l * 0.24} l${-l * 0.2} ${l * 0.1} l${-l * 0.2} ${-l * 0.1} l${-l * 0.25} ${l * 0.14} l${-l * 0.35} ${-l * 0.12} Z" fill="${tapa}"/>` : `<rect x="${x}" y="${y}" width="${l}" height="${l * 0.18}" fill="${tapa}"/>`}
    <g stroke="none" fill="${mota}"><rect x="${x + l * 0.2}" y="${y + l * 0.55}" width="${l * 0.14}" height="${l * 0.14}"/><rect x="${x + l * 0.62}" y="${y + l * 0.72}" width="${l * 0.18}" height="${l * 0.14}"/></g></g>`;
}
const arbol = (x, y, l) => [0, 1, 2].map((i) => cubo(x, y - (i + 1) * l, l, 'tronco')).join('')
  + [[-2, 4], [-1, 4], [0, 4], [1, 4], [2, 4], [-1, 5], [0, 5], [1, 5], [0, 6]].map(([i, j]) => cubo(x + i * l, y - j * l - l * 0, l, 'hoja')).join('');
// nube de bloques (nuestra "nube" del gancho)
export const nube = (x, y, l = 70, op = 1) => `<g fill="#fff" opacity="${op}"><path d="M${x} ${y} h${l * 2} v${-l} h${l * 3} v${l} h${l * 2} v${l * 1.3} h${-l * 7} Z" stroke="${T}" stroke-width="${l / 9}" stroke-linejoin="round"/><path d="M${x + l * 0.2} ${y + l * 1.05} h${l * 6.6}" stroke="#cfe0f4" stroke-width="${l * 0.4}"/></g>`;
const agua = (x, y, w, h, t) => {
  let s = `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#3a8ee0" stroke="${T}" stroke-width="7"/>`;
  for (let i = 0; i < 14; i++) { const u = (t * 0.9 + i * 0.137) % 1; s += `<rect x="${r(x + 14 + ((i * 53) % Math.max(20, w - 50)))}" y="${r(y + u * (h - 70))}" width="18" height="64" fill="#a8d8ff" opacity=".85"/>`; }
  return s;
};

// ---------- el paisaje (se reutiliza en miniatura) ----------
function mundoCielo(luz, t) {
  let s = `<defs><linearGradient id="cPk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3f90e8"/><stop offset="1" stop-color="#bfe6ff"/></linearGradient></defs><rect x="-300" y="-400" width="${ANCHO + 600}" height="2400" fill="url(#cPk)"/>`;
  s += `<rect x="2250" y="230" width="190" height="190" fill="#fff2a0" stroke="#f0c840" stroke-width="22"/>`;
  return s;
}
function mundoFondo(luz, t) {
  let s = '';
  for (const [x, y, l] of [[300, 520, 80], [1350, 380, 96], [2450, 640, 72]]) s += nube(x + (t * 14) % 500 - 150, y, l);
  // montañas lejanas de bloques
  const az = azarFijo(401);
  let h = 3;
  for (let x = -300; x < ANCHO + 300; x += 110) { h = clamp(h + Math.floor(az() * 3) - 1, 1, 5); for (let j = 0; j < h; j++) s += cubo(x, 1270 - j * 110, 110, j === h - 1 ? 'pasto' : 'piedra', 3); }
  s += `<defs><linearGradient id="bruma" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#bfe6ff" stop-opacity="0"/><stop offset=".5" stop-color="#bfe6ff" stop-opacity=".55"/><stop offset="1" stop-color="#bfe6ff" stop-opacity=".4"/></linearGradient></defs><rect x="-300" y="500" width="${ANCHO + 600}" height="880" fill="url(#bruma)"/>`;   // bruma: lo lejano se ve más claro
  return s + `<rect x="-300" y="1360" width="${ANCHO + 600}" height="700" fill="#5aa8e0"/>`;
}
function mundoMedio(luz, t) {
  let s = nube(1370, 690, 74) + `<rect x="-300" y="1460" width="${ANCHO + 600}" height="700" fill="#2f7ed0"/>`;
  for (let i = 0; i < 40; i++) s += `<rect x="${r(((i * 397 + t * 40) % (ANCHO + 200)) - 100)}" y="${1500 + ((i * 71) % 380)}" width="70" height="10" fill="#9ad0ff" opacity=".8"/>`;
  const L = 130;
  // colina izquierda con la cascada
  const alturas = [6, 6, 7, 7, 8, 5, 4, 3];
  alturas.forEach((h, i) => { for (let j = 0; j < h; j++) s += cubo(200 + i * L, 1600 - j * L, L, j === h - 1 ? 'pasto' : j < 2 ? 'piedra' : 'tierra'); });
  s += agua(200 + 4 * L + 20, 1600 - 7 * L, 90, 7 * L + 190, t);
  for (let i = 0; i < 8; i++) s += `<circle cx="${r(780 + Math.sin(t * 5 + i * 2) * 90)}" cy="${r(1790 + (i % 3) * 18)}" r="${r(22 + Math.sin(t * 7 + i) * 8)}" fill="#fff" opacity=".8"/>`;
  s += arbol(330, 1600 - 5 * L, 90);
  // playa del centro: arena mezclada con tierra
  const az = azarFijo(402);
  for (let i = 0; i < 16; i++) s += cubo(1240 + i * L, 1640 + (i % 3 === 0 ? 40 : 0), L, az() > 0.72 ? 'tierra' : 'arena');
  for (let i = 0; i < 17; i++) s += cubo(1180 + i * L, 1770, L, az() > 0.6 ? 'tierra' : 'arena');
  // loma derecha
  [2, 3, 4, 4].forEach((h, i) => { for (let j = 0; j < h; j++) s += cubo(2650 + i * L, 1640 - j * L, L, j === h - 1 ? 'pasto' : 'tierra'); });
  return s + arbol(2780, 1250, 80) + arbol(3040, 1120, 70);
}
const mundoFrente = (luz, t) => [-120, 20, 3120, 3260].map((x, i) => cubo(x, 1790 - (i % 2) * 40, 190, 'pasto', 8)).join('') + polvo({ x: 600, y: 700, w: 2200, h: 900 }, t, { n: 26, op: 0.7, semilla: 403 });

// marcas de pistas: recuadros en las nubes y flecha en el agua
const pistas = (t, desde, aguaDesde = desde + 2) => {
  const a = clamp((t - desde) / 0.3, 0, 1), b = clamp((t - aguaDesde) / 0.3, 0, 1);
  let s = '';
  if (a > 0) s += `<g fill="none" stroke="#ff3b30" stroke-width="16" stroke-dasharray="46 22" stroke-dashoffset="${r(-t * 90)}" opacity="${a}"><rect x="1250" y="560" width="760" height="300"/><path d="M1630 860 L1630 1520"/></g><g opacity="${a}" stroke="${T}" stroke-width="11" stroke-linejoin="round"><rect x="1520" y="1530" width="220" height="150" rx="24" fill="#2a2a32"/><rect x="1590" y="1496" width="90" height="40" rx="10" fill="#2a2a32"/><circle cx="1630" cy="1604" r="52" fill="#7ac8f0"/><circle cx="1706" cy="1560" r="12" fill="#ff3b30"/></g>`;
  if (b > 0) s += `<g opacity="${b}" stroke="${T}" stroke-width="10" stroke-linejoin="round"><path transform="translate(${r(Math.sin(t * 6) * 18)} 0)" d="M990 1170 h230 v-60 l150 120 l-150 120 v-60 h-230 Z" fill="#ff3b30"/></g>`;
  return s;
};

export function mundo(op = {}) {
  return texturizar(lugar('mundo', mundoFondo,
    (luz, t) => mundoMedio(luz, t) + (op.pistasDesde ? pistas(t, op.pistasDesde, op.aguaDesde) : ''), mundoFrente,
    { nube: { x: 1630, y: 720, capa: 'medio' }, cascada: { x: 830, y: 1250, capa: 'medio' }, colina: { x: 700, y: 900, capa: 'medio' },
      centro: { x: 1700, y: 1150, capa: 'medio' }, playa: { x: 2000, y: 1600, capa: 'medio' }, cielo: { x: 1700, y: 600, capa: 'medio' } },
    [{ x: 2345, y: 325, r: 600, capa: 'cielo' }], mundoCielo), {
    fondo: (luz, t) => pajaros(900, 500, t, { n: 4 }),
  });
}

// nuestra "foto": el paisaje encogido dentro de un marco (x,y = centro, l = lado)
export function foto(x, y, l, t = 0, gris = false) {
  const e = l / 1800, id = `foto_${r(x)}_${r(y)}_${r(l)}`;
  return `<g><clipPath id="${id}"><rect x="${x - l / 2}" y="${y - l / 2}" width="${l}" height="${l}"/></clipPath>
    <g clip-path="url(#${id})"><g transform="translate(${x - 1500 * e} ${y - 1050 * e}) scale(${e})">${mundoCielo({}, t)}${mundoFondo({}, 3)}${mundoMedio({}, t)}</g>${gris ? `<rect x="${x - l / 2}" y="${y - l / 2}" width="${l}" height="${l}" fill="#556" opacity=".55"/>` : ''}</g>
    <rect x="${x - l / 2}" y="${y - l / 2}" width="${l}" height="${l}" fill="none" stroke="${T}" stroke-width="${Math.max(6, l / 40)}"/></g>`;
}

// ---------- lista de servidores (interfaz inventada) ----------
const lista_ = (() => {
  const fondo = () => `<rect x="-300" y="-400" width="${ANCHO + 600}" height="2800" fill="#4a3626"/>` + Array.from({ length: 260 }, (_, i) => cubo(-300 + (i % 20) * 200, -200 + Math.floor(i / 20) * 200, 200, 'tierra', 3)).join('') + `<rect x="-300" y="-400" width="${ANCHO + 600}" height="2800" fill="#000" opacity=".45"/>`;
  const medio = (luz, t) => {
    let s = '';
    const nombres = ['MUNDO DE LOS AMIGOS', 'ISLA SKY 24/7', 'SUPERVIVENCIA TOTAL', 'CASTILLOS Y MINAS', 'PACK DE TEXTURAS'];
    nombres.forEach((n, i) => {
      const y = 330 + i * 300 - ((t * 25) % 40);
      s += `<g><rect x="1250" y="${y}" width="900" height="260" rx="14" fill="#1c1c22" stroke="${i === 1 ? '#fff' : '#6a6a72'}" stroke-width="10"/>${foto(1370, y + 130, 190, t)}
        <text x="1490" y="${y + 100}" font-family="Arial Black, Arial" font-weight="900" font-size="42" fill="#fff">${n}</text>
        <text x="1490" y="${y + 180}" font-family="Arial" font-size="40" fill="#9aa0aa">un mundo para jugar</text></g>`;
    });
    return s;
  };
  return lugar('lista', fondo, medio, () => '', { centro: { x: 1700, y: 940, capa: 'medio' }, icono: { x: 1700, y: 760, capa: 'medio' } });
})();
export const lista = texturizar(lista_);

// ---------- pared con calendario ----------
const cuarto = (color, piso) => `<rect x="-300" y="-400" width="${ANCHO + 600}" height="1900" fill="${color}"/>` + trazos({ x: -300, y: -300, w: ANCHO + 600, h: 1700 }, { n: 160, op: 0.08, largo: 90, ang: 90, semilla: 411 }) + `<rect x="-300" y="1480" width="${ANCHO + 600}" height="900" fill="${piso}" stroke="${T}" stroke-width="9"/>` + vetas({ x: -300, y: 1500, w: ANCHO + 600, h: 600 }, { n: 18, semilla: 412 });
const caja = (x, y, w, h, f, rx = 12) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${f}" stroke="${T}" stroke-width="9"/>`;
const ventana = (x, y) => caja(x, y, 380, 420, '#8ad0ff') + nube(x + 50, y + 130, 36) + `<path d="M${x + 190} ${y} V${y + 420} M${x} ${y + 210} H${x + 380}" stroke="${T}" stroke-width="12"/>` + caja(x - 30, y + 420, 440, 40, '#c8924a');
const estante = (x, y) => caja(x, y, 460, 30, '#7a5634') + [['#e0453a', 40, 130], ['#2f9e6a', 40, 160], ['#e0b440', 50, 110], ['#2f7ed0', 36, 150], ['#7a4ad0', 44, 135]].map(([c, w, h], i) => caja(x + 20 + i * 52, y - h, w, h, c, 6)).join('') + cubo(x + 320, y - 100, 100, 'pasto', 7);
const maceta = (x, y) => caja(x - 70, y - 120, 140, 120, '#c8603a') + [-70, 0, 70].map((d, i) => `<ellipse cx="${x + d}" cy="${y - 190 - (i % 2) * 60}" rx="52" ry="90" fill="#3f9a3a" stroke="${T}" stroke-width="8" transform="rotate(${d / 3} ${x + d} ${y - 150})"/>`).join('');
const taza = (x, y, t) => caja(x, y - 90, 80, 90, '#fff') + `<path d="M${x + 80} ${y - 70} q40 20 0 46" fill="none" stroke="${T}" stroke-width="9"/><path d="M${x + 25} ${y - 110} q${r(Math.sin(t * 3) * 18)} -30 0 -60 M${x + 55} ${y - 110} q${r(Math.cos(t * 3) * 18)} -30 0 -60" fill="none" stroke="#fff" stroke-width="9" opacity=".6" stroke-linecap="round"/>`;
const MESES = ['ENERO', 'FEBRERO', 'MARZO', 'ABRIL', 'MAYO', 'JUNIO', 'JULIO', 'AGOSTO', 'SEPTIEMBRE'];
export function calendario(op = {}) {
  const medio = (luz, t) => {
    const k = op.meses ? Math.floor(clamp((t - op.meses[0]) / (op.meses[1] - op.meses[0]), 0, 0.999) * 9) : 0;
    const hoja = (titulo, grande) => `<g stroke="${T}" stroke-width="10" stroke-linejoin="round"><rect x="1330" y="360" width="740" height="780" rx="26" fill="#fffaf0"/><rect x="1330" y="360" width="740" height="190" rx="26" fill="#e0453a"/><circle cx="1480" cy="360" r="26" fill="#888"/><circle cx="1920" cy="360" r="26" fill="#888"/></g>${txt(1700, 495, titulo, 96)}${txt(1700, 900, grande, 250, T, 0)}`;
    let s = ventana(900, 420) + estante(2130, 700) + maceta(2420, 1500) + caja(900, 1300, 520, 40, '#c8924a') + caja(930, 1340, 40, 160, '#9a6a40') + caja(1350, 1340, 40, 160, '#9a6a40') + taza(1050, 1300, t) + hoja(op.meses ? MESES[k] : 'AÑO', op.meses ? '2020' : '2010');
    // hojas arrancadas que caen
    if (op.meses) for (let i = 0; i < k; i++) { const d = t - op.meses[0] - (i / 9) * (op.meses[1] - op.meses[0]); if (d < 1.2) s += `<g transform="translate(${r(1700 + (i % 2 ? 1 : -1) * 420 * d)} ${r(900 + 900 * d * d)}) rotate(${r((i % 2 ? 1 : -1) * 90 * d)})"><rect x="-230" y="-260" width="460" height="520" rx="20" fill="#fffaf0" stroke="${T}" stroke-width="9"/><rect x="-230" y="-260" width="460" height="110" fill="#e0453a"/></g>`; }
    return s;
  };
  return texturizar(lugar('calendario', () => cuarto('#6aa8c8', '#9a6a40'), medio,
    (luz, t) => polvo({ x: 700, y: 400, w: 2000, h: 1100 }, t, { n: 20, semilla: 413 }),
    { hoja: { x: 1700, y: 760, capa: 'medio' } }));
}

// ---------- semilla que brota ----------
export function huerto(op = {}) {
  const desde = op.desde ?? 0;
  const medio = (luz, t) => {
    const g = clamp((t - desde) / 1.6, 0, 1);
    let s = nube(950, 480, 40, 0.5) + nube(2100, 760, 52, 0.5) + [[880, 1000, 80], [2420, 1050, 100], [2250, 380, 60], [1050, 700, 56]].map(([x, y, l], i) => cubo(x, y + r(Math.sin(t * 1.6 + i * 2) * 24), l, ['pasto', 'piedra', 'arena', 'tierra'][i], 6)).join('');
    for (let i = 0; i < 7; i++) s += cubo(990 + i * 200, 1420, 200, 'pasto', 7);
    for (let i = 0; i < 7; i++) s += cubo(990 + i * 200, 1620, 200, 'tierra', 7);
    // semilla y brote que se vuelve arbolito de bloques
    s += `<ellipse cx="1700" cy="1420" rx="60" ry="42" fill="#e0b440" stroke="${T}" stroke-width="9"/>`;
    s += `<g transform="translate(1700 1400) scale(${(g * (1 + 0.08 * Math.sin(g * Math.PI))).toFixed(3)}) translate(-1700 -1400)">${arbol(1655, 1400, 90)}</g>`;
    // números que suben sin fin
    const az = azarFijo(421);
    for (let i = 0; i < 7; i++) {
      const u = (t * (0.14 + az() * 0.14) + az()) % 1, x = 1450 + az() * 500;
      const n = String(Math.floor(az() * 9e11 + 1e11));
      s += `<text x="${r(x)}" y="${r(1300 - u * 1100)}" text-anchor="middle" font-family="Consolas, monospace" font-weight="700" font-size="48" fill="#eaffea" stroke="${T}" stroke-width="8" paint-order="stroke" opacity="${(g * Math.sin(u * Math.PI)).toFixed(2)}">${n}</text>`;
    }
    return s;
  };
  return texturizar(lugar('huerto', () => `<rect x="-300" y="-400" width="${ANCHO + 600}" height="2800" fill="#2a4a6a"/>` + rayos(1700, 0, { op: 0.12 }), medio,
    (luz, t) => polvo({ x: 800, y: 500, w: 1800, h: 1000 }, t, { n: 30, semilla: 422 }),
    { semilla: { x: 1700, y: 1380, capa: 'medio' }, arbol: { x: 1700, y: 1050, capa: 'medio' }, numeros: { x: 1700, y: 600, capa: 'medio' } },
    [{ x: 1700, y: 1300, r: 600, capa: 'medio' }]));
}

// ---------- sala de computadoras ----------
const salaMedio = (luz, t) => {
  let s = caja(1450, 270, 500, 250, '#f0e4c8') + txt(1700, 380, 'MISIÓN:', 70, '#e0453a', 0) + txt(1700, 470, 'LA SEMILLA', 70, T, 0);
  for (let f = 0; f < 3; f++) {
    const y = 620 + f * 290;
    s += `<rect x="300" y="${y + 170}" width="2800" height="34" fill="#7a5634" stroke="${T}" stroke-width="7"/>`;
    for (let i = 0; i < 11; i++) {
      const on = Math.sin(t * 1.6 + i * 2.3 + f * 4.1) > -0.75;
      s += `<g stroke="${T}" stroke-width="7"><rect x="${350 + i * 250}" y="${y}" width="190" height="140" rx="10" fill="#2a2a32"/><rect x="${364 + i * 250}" y="${y + 14}" width="162" height="108" fill="${on ? ['#7ae0a0', '#7ac8f0', '#f0c858'][(i + f) % 3] : '#15151c'}"/><rect x="${428 + i * 250}" y="${y + 140}" width="34" height="30" fill="#4a4a52"/></g>`;
      if (on) s += `<rect x="${380 + i * 250}" y="${y + 34 + ((t * 90 + i * 20) % 60)}" width="${60 + (i % 3) * 30}" height="10" fill="#14281f" opacity=".7"/>`;
    }
  }
  s += caja(300, 1500, 2800, 50, '#9a6a40') + taza(1180, 1500, t) + taza(2150, 1500, t + 2) + maceta(2600, 1500);
  for (let i = 0; i < 6; i++) s += `<path d="M${420 + i * 480} 1550 q${80 + i * 10} 220 260 130" fill="none" stroke="#15151c" stroke-width="12"/>`;
  return s;
};
export const sala = texturizar(lugar('sala', () => cuarto('#26304a', '#4a3a30'), salaMedio,
  (luz, t) => polvo({ x: 600, y: 500, w: 2200, h: 1000 }, t, { n: 24, semilla: 431 }),
  { pantallas: { x: 1700, y: 900, capa: 'medio' }, mesa: { x: 1700, y: 1500, capa: 'medio' } },
  [{ x: 1000, y: 900, r: 600, capa: 'medio' }, { x: 2400, y: 900, r: 600, capa: 'medio' }]));

// ---------- monitor gigante ----------
export function pantalla(op = {}) {
  const { modo = 'contador', desde = 0, hasta = desde + 2 } = op;
  const medio = (luz, t) => {
    const u = clamp((t - desde) / (hasta - desde), 0, 1);
    let s = `<g stroke="${T}" stroke-width="14" stroke-linejoin="round"><rect x="1040" y="420" width="1320" height="920" rx="40" fill="#3a3a44"/><rect x="1090" y="470" width="1220" height="820" rx="20" fill="#0c1a14"/><path d="M1580 1340 h240 l40 130 h-320 Z" fill="#4a4a52"/><rect x="1400" y="1460" width="600" height="60" rx="18" fill="#3a3a44"/></g>`;
    s += caja(880, 1520, 1660, 60, '#9a6a40') + caja(1250, 1470, 520, 50, '#c8ccd4') + taza(2080, 1520, t) + estante(2430, 720) + ventana(600, 300) + maceta(920, 1520);
    if (modo === 'contador') {
      const n = Math.floor(u * u * 281474976710656).toLocaleString('es-ES');
      s += txt(1700, 660, 'SEMILLAS PROBADAS', 74, '#7ae0a0', 0) + txt(1700, 900, n, 78, '#fff', 0);
      for (let i = 0; i < 5; i++) s += `<text x="1700" y="${1030 + i * 56}" text-anchor="middle" font-family="Consolas, monospace" font-size="42" fill="#3a8a5a">${String(Math.abs(Math.floor(Math.sin(i * 91.7 + Math.floor(t * 14) * 13.3) * 9e15)))}</text>`;
    } else if (modo === 'barra') {
      const p = 95 + u * 4.9;
      s += txt(1700, 660, 'BUSCANDO…', 90, '#7ae0a0', 0) + `<rect x="1180" y="800" width="1040" height="150" rx="30" fill="#1c2a22" stroke="#7ae0a0" stroke-width="10"/><rect x="1200" y="820" width="${r(1000 * p / 100)}" height="110" rx="20" fill="#7ae0a0"/>` + txt(1700, 1130, `${p.toFixed(1).replace('.', ',')} %`, 140, '#fff', 0);
    } else {
      const n = Math.floor(u * SEMILLA.length);
      s += txt(1700, 640, '¡ENCONTRADA!', 110, '#f0c858', 0) + '';
      s += `<text x="1700" y="900" text-anchor="middle" font-family="Consolas, monospace" font-weight="700" font-size="86" fill="#fff">${SEMILLA.slice(0, n) || '_'}</text>` + (u >= 1 ? txt(1700, 1040, '19 CIFRAS', 100, '#ff3b30', 0) : '');
    }
    return s;
  };
  return texturizar(lugar('pantalla', () => cuarto('#1c2438', '#3a2c26'), medio,
    (luz, t) => polvo({ x: 700, y: 500, w: 2000, h: 900 }, t, { n: 20, semilla: 441 }) + resplandor(1700, 880, 900, { color: '#7ae0a0', op: 0.14, t }),
    { monitor: { x: 1700, y: 880, capa: 'medio' } }, [{ x: 1700, y: 880, r: 900, capa: 'medio' }]));
}

// ---------- muro de fotos sin saber de qué mundo son ----------
export const dudas = texturizar(lugar('dudas', () => cuarto('#34304a', '#4a3a30'), (luz, t) => {
  let s = '';
  for (let f = 0; f < 4; f++) for (let c = 0; c < 3; c++) {
    const x = 1380 + c * 320, y = 440 + f * 320 + r(Math.sin(t * 2 + c + f * 2) * 10);
    s += foto(x, y, 260, t, true) + txt(x, y + 55, '?', 160, '#fff', 18);
  }
  return s;
}, (luz, t) => polvo({ x: 900, y: 400, w: 1600, h: 1200 }, t, { n: 24, semilla: 451 }), { muro: { x: 1700, y: 900, capa: 'medio' } }));

// ---------- reconstrucción bloque a bloque sobre un plano ----------
const PLANO = [3, 4, 4, 5, 3, 2, 1, 1, 1, 2, 3];   // alturas de las columnas
const plano = (fondoColor = '#1c4a7a') => `<rect x="-300" y="-400" width="${ANCHO + 600}" height="2800" fill="${fondoColor}"/><g stroke="#9ac8f0" stroke-width="3" opacity=".35">${Array.from({ length: 45 }, (_, i) => `<path d="M${-300 + i * 90} -400 V2400"/>`).join('')}${Array.from({ length: 32 }, (_, i) => `<path d="M-300 ${-400 + i * 90} H3700"/>`).join('')}</g>`;
export function reconstruccion(op = {}) {
  const { desde = 0, hasta = desde + 3 } = op;
  return texturizar(lugar('reconstruccion', () => plano(), (luz, t) => {
    const total = PLANO.reduce((a, b) => a + b, 0), n = clamp((t - desde) / (hasta - desde), 0, 1) * total;
    let s = foto(1700, 430, 380, t), k = 0;
    PLANO.forEach((h, i) => {
      for (let j = 0; j < h; j++, k++) {
        const x = 1282 + i * 76, y = 1330 - j * 76, u = clamp(n - k, 0, 1);
        s += `<rect x="${x}" y="${y}" width="76" height="76" fill="none" stroke="#fff" stroke-width="4" stroke-dasharray="12 10" opacity=".6"/>`;
        if (u > 0) s += `<g transform="translate(0 ${r(-260 * (1 - u) * (1 - u))})">${cubo(x, y, 76, j === h - 1 ? (h < 3 ? 'arena' : 'pasto') : 'tierra', 6)}</g>`;
      }
    });
    return s + `<path d="M1700 660 l0 150 m-50 -50 l50 60 l50 -60" fill="none" stroke="#fff" stroke-width="18" stroke-linecap="round"/>`;
  }, () => '', { foto: { x: 1700, y: 430, capa: 'medio' }, bloques: { x: 1700, y: 1180, capa: 'medio' }, centro: { x: 1700, y: 900, capa: 'medio' } }));
}

// ---------- comparar semillas candidatas por la altura del terreno ----------
export function comparar(op = {}) {
  const { desde = 0, acierto = desde + 4 } = op;
  return texturizar(lugar('comparar', () => plano('#23304a'), (luz, t) => {
    const ok = t >= acierto, k = Math.floor(Math.max(0, t - desde) / 0.55);
    const az = azarFijo(500 + k);
    const candidata = ok ? PLANO : PLANO.map((h) => clamp(h + Math.floor(az() * 5) - 2, 1, 5));
    const dibuja = (alturas, base, marca) => alturas.map((h, i) => Array.from({ length: h }, (_, j) => cubo(1282 + i * 76, base - (j + 1) * 76, 76, j === h - 1 ? 'pasto' : 'tierra', 5)).join('')
      + (marca && h !== PLANO[i] ? `<rect x="${1282 + i * 76}" y="${base - h * 76}" width="76" height="${h * 76}" fill="#ff3b30" opacity=".5"/>` : '')).join('');
    const color = ok ? '#4cd964' : '#ff3b30';
    return txt(1700, 300, 'LA FOTO', 74) + dibuja(PLANO, 800, false)
      + txt(1700, 1010, ok ? '¡COINCIDE!' : `SEMILLA ${1000 + k * 137}`, 74, ok ? '#4cd964' : '#fff') + dibuja(candidata, 1480, !ok)
      + `<rect x="1262" y="1060" width="876" height="440" fill="none" stroke="${color}" stroke-width="16"/>`
      + `<path d="${ok ? 'M2010 1120 l40 40 l70 -80' : 'M2030 1090 l70 70 m0 -70 l-70 70'}" fill="none" stroke="${color}" stroke-width="26" stroke-linecap="round"/>`;
  }, () => '', { arriba: { x: 1700, y: 560, capa: 'medio' }, abajo: { x: 1700, y: 1240, capa: 'medio' }, centro: { x: 1700, y: 900, capa: 'medio' } }));
}
