// LUGAR: el archivo (la biblioteca de Chispa).
// Escenario ancho (3400 x 1920) para poder recortar en vertical (shorts) y en horizontal (videos largos).
// Tres capas que se deslizan a distinta velocidad cuando la cámara se mueve:
//   fondo  (p 0.85): pared, ventana, mapa, retrato, lámpara
//   medio  (p 1.00): suelo, estantes, reloj de pie, sillón, puerta, alfombra, escritorio  ← aquí va Chispa
//   frente (p 1.30): libros, planta y hiedra muy cerca de la cámara
import { T, azarFijo } from '../util.mjs';

const ANCHO = 3400, ALTO = 1920, SUELO = 1440;

function nube(x, y, s, color = '#fff6ea') {
  return `<path transform="translate(${x} ${y}) scale(${s})" d="M0 40 Q-10 0 30 4 Q44 -26 82 -8 Q112 -24 128 10 Q164 12 156 40 Z" fill="${color}" stroke="${T}" stroke-width="${5 / s}" stroke-linejoin="round"/>`;
}

// ---------------- FONDO ----------------
function fondo(luz, t) {
  const az = azarFijo(5);
  let s = `<defs>
    <linearGradient id="cieloArch" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${luz.cielo[0]}"/><stop offset="1" stop-color="${luz.cielo[1]}"/></linearGradient>
    <linearGradient id="rayoVentana" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff3c8" stop-opacity="${0.5 * (1 - luz.estrellas)}"/><stop offset="1" stop-color="#fff3c8" stop-opacity="0"/></linearGradient>
  </defs>
  <rect x="-200" y="-100" width="${ANCHO + 400}" height="${SUELO + 200}" fill="#e6c08e"/>`;
  for (let x = -200; x < ANCHO + 200; x += 80) s += `<rect x="${x}" y="-100" width="30" height="${SUELO + 200}" fill="#dcb27f"/>`;
  s += `<rect x="-200" y="-100" width="${ANCHO + 400}" height="150" fill="#9a6a3a" stroke="${T}" stroke-width="8"/>`;
  // ventana en arco (centro del escenario)
  const vx = 1700, v0 = 1470, v1 = 1930;
  const arco = `M${v0} 1060 L${v0} 420 Q${vx} 180 ${v1} 420 L${v1} 1060 Z`;
  s += `<path d="${arco}" fill="url(#cieloArch)" stroke="${T}" stroke-width="10"/>`;
  if (luz.estrellas > 0.01) {
    const ae = azarFijo(9);
    for (let i = 0; i < 26; i++) {
      const x = v0 + 20 + ae() * 420, y = 330 + ae() * 460, r = 3 + ae() * 4;
      const tit = 0.6 + 0.4 * Math.sin(t * 3 + i);
      s += `<circle cx="${x}" cy="${y}" r="${r}" fill="#fff8d0" opacity="${luz.estrellas * tit}"/>`;
    }
  }
  const astro = luz.astro === 'sol'
    ? `<circle cx="1820" cy="520" r="54" fill="${luz.astroColor}" stroke="${T}" stroke-width="6"/>`
    : `<path d="M1830 470 a56 56 0 1 0 40 90 a46 46 0 1 1 -40 -90 Z" fill="${luz.astroColor}" stroke="${T}" stroke-width="6"/>`;
  s += `<g opacity="${luz.astroOp ?? 1}">${astro}</g>`;
  s += `<g opacity="${1 - luz.estrellas * 0.8}">${nube(1510, 420, 0.9)}${nube(1690, 600, 0.7)}</g>`;
  // ciudad dentro de la ventana
  const casa = luz.estrellas > 0.5 ? '#3a4a78' : '#9fc3dd', techo = luz.estrellas > 0.5 ? '#2a3560' : '#7fa8c8', luzCasa = luz.estrellas > 0.5 ? '#ffd27a' : '#c8def0';
  s += `<g stroke="#2c3e5a" stroke-width="4">
    <rect x="1490" y="860" width="90" height="200" fill="${casa}"/><path d="M1480 860 L1535 800 L1590 860 Z" fill="${techo}"/><rect x="1515" y="900" width="22" height="30" fill="${luzCasa}"/>
    <rect x="1610" y="760" width="70" height="300" fill="${casa}"/><path d="M1602 760 L1645 680 L1688 760 Z" fill="${techo}"/><rect x="1632" y="820" width="22" height="30" fill="${luzCasa}"/>
    <rect x="1710" y="900" width="160" height="160" fill="${casa}"/><path d="M1700 900 L1790 840 L1880 900 Z" fill="${techo}"/><rect x="1740" y="950" width="22" height="30" fill="${luzCasa}"/><rect x="1810" y="950" width="22" height="30" fill="${luzCasa}"/></g>
    <g stroke="${T}" stroke-width="10" fill="none"><path d="${arco}"/><line x1="${vx}" y1="300" x2="${vx}" y2="1060"/><line x1="${v0}" y1="700" x2="${v1}" y2="700"/></g>
    <rect x="1440" y="1050" width="520" height="40" rx="8" fill="#9a6a3a" stroke="${T}" stroke-width="8"/>
    <path d="M${v0} 1090 L${v1} 1090 L2140 ${SUELO + 100} L1260 ${SUELO + 100} Z" fill="url(#rayoVentana)"/>`;
  // mapa del mundo clavado en la pared (izquierda)
  s += `<g stroke="${T}" stroke-width="8" stroke-linejoin="round">
    <path d="M300 430 L820 450 L800 860 L290 840 Z" fill="#f1dfb0"/>
    <path d="M360 520 Q420 480 470 530 Q500 600 440 640 Q380 630 360 520 Z M400 680 Q450 660 460 720 Q440 800 410 790 Q390 740 400 680 Z" fill="#9cc47a" stroke-width="5"/>
    <path d="M540 500 Q640 470 700 520 Q730 590 650 600 Q600 640 560 600 Q520 560 540 500 Z M600 640 Q660 650 650 730 Q610 760 590 700 Z" fill="#9cc47a" stroke-width="5"/>
    <path d="M700 700 Q750 690 760 740 Q730 770 700 750 Z" fill="#9cc47a" stroke-width="5"/>
    <path d="M440 560 Q540 520 620 560 Q660 640 630 700" fill="none" stroke="#c0392b" stroke-width="5" stroke-dasharray="14 10"/>
    <circle cx="440" cy="560" r="12" fill="#e0453a" stroke-width="4"/><circle cx="630" cy="700" r="12" fill="#e0453a" stroke-width="4"/>
    <circle cx="310" cy="440" r="9" fill="#c9973a" stroke-width="4"/><circle cx="810" cy="455" r="9" fill="#c9973a" stroke-width="4"/></g>`;
  // retrato de un antepasado bigotudo (derecha)
  s += `<g stroke="${T}" stroke-width="8" stroke-linejoin="round">
    <rect x="2600" y="380" width="340" height="440" rx="12" fill="#c9973a"/>
    <rect x="2635" y="415" width="270" height="370" fill="#5a7a6a"/>
    <path d="M2680 785 Q2770 640 2860 785 Z" fill="#3a3340"/>
    <circle cx="2770" cy="590" r="78" fill="#fbfaf5"/>
    <ellipse cx="2745" cy="585" rx="8" ry="10" fill="${T}" stroke="none"/><ellipse cx="2795" cy="585" rx="8" ry="10" fill="${T}" stroke="none"/>
    <path d="M2770 612 C2750 600 2725 608 2722 628 C2740 620 2758 624 2770 618 C2782 624 2800 620 2818 628 C2815 608 2790 600 2770 612 Z" fill="${T}" stroke-width="3"/>
    <path d="M2712 530 Q2770 470 2828 530 L2828 512 Q2770 440 2712 512 Z" fill="#3a3340" stroke-width="5"/></g>`;
  // lámpara colgante
  const vaiven = Math.sin(t * 1.3) * 3;
  s += `<g transform="rotate(${vaiven} 1700 0)"><line x1="1700" y1="40" x2="1700" y2="150" stroke="${T}" stroke-width="6"/>
    <circle cx="1700" cy="215" r="90" fill="#ffe6a0" opacity="${0.25 + 0.3 * luz.vela}"/>
    <path d="M1640 150 L1760 150 L1800 230 L1600 230 Z" fill="#2f8f6a" stroke="${T}" stroke-width="8" stroke-linejoin="round"/>
    <ellipse cx="1700" cy="236" rx="40" ry="14" fill="#fff3c0" stroke="${T}" stroke-width="5"/></g>`;
  // rodapié
  s += `<rect x="-200" y="${SUELO - 40}" width="${ANCHO + 400}" height="60" fill="#8a5530" stroke="${T}" stroke-width="8"/>`;
  return s;
}

// ---------------- MEDIO ----------------
function estante(x0, w, semilla) {
  const az = azarFijo(semilla);
  let e = `<rect x="${x0}" y="80" width="${w}" height="${SUELO - 70}" fill="#7a4a26" stroke="${T}" stroke-width="10"/>`;
  for (let f = 0; f < 6; f++) {
    const y = 120 + f * 215;
    let bx = x0 + 20;
    while (bx < x0 + w - 40) {
      const bw = 24 + az() * 26, bh = 115 + az() * 70;
      const col = ['#c94a3a', '#3d6fa8', '#e0a83a', '#4f8f4f', '#7a4f9a', '#d97a4a', '#2f8f8a'][Math.floor(az() * 7)];
      const incl = az() < 0.1 ? 8 : 0;
      e += `<rect x="${bx}" y="${y + 185 - bh}" width="${bw}" height="${bh}" fill="${col}" stroke="${T}" stroke-width="5" transform="rotate(${incl} ${bx} ${y + 185})"/>
        <line x1="${bx + 5}" y1="${y + 205 - bh}" x2="${bx + bw - 5}" y2="${y + 205 - bh}" stroke="#f3d98a" stroke-width="4"/>`;
      bx += bw + 2;
    }
    e += `<rect x="${x0}" y="${y + 185}" width="${w}" height="30" fill="#5a3418" stroke="${T}" stroke-width="7"/>`;
  }
  return e;
}

function relojDePie(t) {
  const a = Math.sin(t * Math.PI) * 14; // péndulo
  const h = (t / 60) * 360;             // segundero de adorno
  return `<g stroke="${T}" stroke-width="9" stroke-linejoin="round">
    <rect x="2470" y="760" width="240" height="680" rx="14" fill="#7a4a26"/>
    <path d="M2450 760 Q2590 620 2730 760 Z" fill="#8a5530"/>
    <circle cx="2590" cy="880" r="92" fill="#fff6da"/>
    <rect x="2520" y="1010" width="140" height="330" rx="10" fill="#3a2a22"/>
    <g transform="rotate(${a} 2590 1020)"><line x1="2590" y1="1020" x2="2590" y2="1250" stroke-width="6"/><circle cx="2590" cy="1260" r="30" fill="#c9973a" stroke-width="6"/></g>
    <line x1="2590" y1="880" x2="2590" y2="815" stroke-width="7" stroke-linecap="round"/>
    <line x1="2590" y1="880" x2="${2590 + 60 * Math.sin(h * Math.PI / 180)}" y2="${880 - 60 * Math.cos(h * Math.PI / 180)}" stroke-width="5" stroke-linecap="round"/>
    <circle cx="2590" cy="880" r="10" fill="${T}"/></g>`;
}

function medio(luz, t) {
  let s = '';
  // suelo
  s += `<rect x="-200" y="${SUELO}" width="${ANCHO + 400}" height="${ALTO - SUELO + 200}" fill="#a86c3c" stroke="${T}" stroke-width="8"/>`;
  for (let i = 0; i < 7; i++) s += `<line x1="-200" y1="${SUELO + 40 + i * 75}" x2="${ANCHO + 200}" y2="${SUELO + 40 + i * 75}" stroke="#8a5530" stroke-width="5"/>`;
  // estantes alrededor de la ventana y uno a la izquierda
  s += estante(1080, 330, 11) + estante(1990, 330, 23) + estante(-60, 260, 37);
  // sillón rojo bajo el mapa
  s += `<g stroke="${T}" stroke-width="9" stroke-linejoin="round">
    <rect x="370" y="1080" width="380" height="300" rx="60" fill="#b8363a"/>
    <rect x="330" y="1220" width="90" height="230" rx="40" fill="#a32e33"/><rect x="700" y="1220" width="90" height="230" rx="40" fill="#a32e33"/>
    <rect x="400" y="1290" width="320" height="130" rx="30" fill="#c94448"/>
    <line x1="380" y1="1450" x2="380" y2="1500"/><line x1="740" y1="1450" x2="740" y2="1500"/></g>`;
  // reloj de pie y puerta (derecha)
  s += relojDePie(t);
  s += `<g stroke="${T}" stroke-width="10" stroke-linejoin="round">
    <path d="M2960 ${SUELO} L2960 620 Q3130 500 3300 620 L3300 ${SUELO} Z" fill="#6b3f22"/>
    <rect x="3000" y="700" width="120" height="300" rx="10" fill="#7a4a26" stroke-width="7"/><rect x="3140" y="700" width="120" height="300" rx="10" fill="#7a4a26" stroke-width="7"/>
    <rect x="3000" y="1050" width="260" height="330" rx="10" fill="#7a4a26" stroke-width="7"/>
    <circle cx="3230" cy="1030" r="16" fill="#f2c14e" stroke-width="6"/></g>`;
  // alfombra
  s += `<ellipse cx="1560" cy="1770" rx="560" ry="120" fill="#b8363a" stroke="${T}" stroke-width="8"/>
    <ellipse cx="1560" cy="1770" rx="480" ry="88" fill="none" stroke="#f2c14e" stroke-width="8"/>`;
  // escritorio con globo, pergaminos y vela
  const llama = 1 + 0.12 * Math.sin(t * 13) + 0.06 * Math.sin(t * 29);
  const giroGlobo = (t * 30) % 160;
  s += `<g stroke="${T}" stroke-width="9" stroke-linejoin="round" stroke-linecap="round">
    <rect x="1800" y="1420" width="460" height="40" rx="8" fill="#8a5530"/>
    <rect x="1820" y="1460" width="420" height="270" fill="#7a4a26"/>
    <rect x="1850" y="1495" width="160" height="62" rx="6" fill="#8a5530"/><circle cx="1930" cy="1526" r="8" fill="#f2c14e"/>
    <rect x="2050" y="1495" width="160" height="62" rx="6" fill="#8a5530"/><circle cx="2130" cy="1526" r="8" fill="#f2c14e"/>
    <line x1="1900" y1="1340" x2="1900" y2="1420"/><path d="M1860 1420 L1940 1420"/>
    <defs><clipPath id="globoClip"><circle cx="1900" cy="1280" r="66"/></clipPath></defs>
    <circle cx="1900" cy="1280" r="66" fill="#4f9ad0"/>
    <g clip-path="url(#globoClip)" stroke-width="5">
      <path transform="translate(${giroGlobo - 80} 0)" d="M1860 1240 Q1890 1220 1900 1262 Q1922 1282 1890 1314 Q1864 1294 1860 1240 Z M1922 1222 Q1952 1232 1958 1272 Q1938 1284 1926 1252 Z M1700 1240 Q1730 1220 1740 1262 Q1762 1282 1730 1314 Q1704 1294 1700 1240 Z M1762 1222 Q1792 1232 1798 1272 Q1778 1284 1766 1252 Z" fill="#6ab35a"/></g>
    <circle cx="1900" cy="1280" r="66" fill="none"/>
    <path d="M1826 1282 Q1900 1196 1974 1282" fill="none" stroke="#c9973a" stroke-width="10"/>
    <rect x="1990" y="1380" width="150" height="40" rx="18" fill="#f3e4bf"/>
    <rect x="2015" y="1340" width="110" height="40" rx="18" fill="#efdcb0"/>
    <rect x="2165" y="1340" width="30" height="80" fill="#fff6e0"/>
    <path transform="translate(2180 1340) scale(${llama})" d="M0 -40 Q-15 -20 0 0 Q15 -20 0 -40 Z" fill="#ffb13a" stroke-width="5"/></g>`;
  return s;
}

// ---------------- FRENTE ----------------
function frente(luz, t) {
  const hoja = (x, y, r) => `<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${r * 0.6}" fill="#4f9a4a" stroke="${T}" stroke-width="7" transform="rotate(${(x * 7) % 60 - 30} ${x} ${y})"/>`;
  let s = '';
  // pila de libros abajo a la izquierda
  s += `<g stroke="${T}" stroke-width="10" stroke-linejoin="round">
    <rect x="80" y="1800" width="560" height="110" rx="10" fill="#3d6fa8"/>
    <rect x="120" y="1700" width="500" height="100" rx="10" fill="#c94a3a"/>
    <rect x="60" y="1610" width="520" height="90" rx="10" fill="#e0a83a"/>
    <line x1="120" y1="1655" x2="540" y2="1655" stroke="#fff3c0" stroke-width="6"/></g>`;
  // planta grande abajo a la derecha
  const mece = Math.sin(t * 1.1) * 2;
  s += `<g transform="rotate(${mece} 3150 1900)">${hoja(3020, 1600, 90)}${hoja(3180, 1540, 100)}${hoja(3290, 1640, 90)}${hoja(3100, 1700, 80)}</g>
    <path d="M3020 1720 L3320 1720 L3280 1960 L3060 1960 Z" fill="#c4643f" stroke="${T}" stroke-width="10" stroke-linejoin="round"/>`;
  // hiedra colgando arriba a la izquierda
  s += `<path d="M-100 -40 Q200 120 520 40" fill="none" stroke="#3f7a3a" stroke-width="12"/>`;
  for (let i = 0; i < 6; i++) s += hoja(-40 + i * 100, 40 + Math.sin(i) * 50 + 60, 55);
  return s;
}

const archivoBase = {
  nombre: 'archivo',
  ancho: ANCHO, alto: ALTO, suelo: SUELO,
  capas: [
    { nombre: 'fondo', p: 0.85, dibujar: fondo },
    { nombre: 'medio', p: 1.0, dibujar: medio },
    { nombre: 'personajes', p: 1.0 },          // aquí la escena pone a los personajes
    { nombre: 'frente', p: 1.3, dibujar: frente },
  ],
  // marcas con nombre: la cámara puede "mirar" cualquiera de ellas
  marcas: {
    todo:       { x: 1700, y: 1000, capa: 'medio' },
    ventana:    { x: 1700, y: 700,  capa: 'fondo' },
    mapa:       { x: 555,  y: 645,  capa: 'fondo' },
    retrato:    { x: 2770, y: 600,  capa: 'fondo' },
    estantes:   { x: 1245, y: 800,  capa: 'medio' },
    reloj:      { x: 2590, y: 950,  capa: 'medio' },
    sillon:     { x: 560,  y: 1280, capa: 'medio' },
    puerta:     { x: 3130, y: 1000, capa: 'medio' },
    escritorio: { x: 2030, y: 1450, capa: 'medio' },
    globo:      { x: 1900, y: 1290, capa: 'medio' },
    vela:       { x: 2180, y: 1330, capa: 'medio' },
  },
  // fuentes de luz cálida (en coordenadas del escenario)
  brillos: [{ x: 2180, y: 1310, r: 260, capa: 'medio' }, { x: 1700, y: 236, r: 300, capa: 'fondo' }],
};

// ---- textura y detalle (pintado) ----
import { texturizar, manchas, trazos, vetas, hierba, piedras, hojas, niebla, polvo } from '../textura.mjs';
const archivoT = texturizar(archivoBase, {
  fondo: () => manchas({ x: -200, y: 50, w: ANCHO + 400, h: SUELO - 90 }, { n: 60, op: 0.29, tam: 240, semilla: 11 })
    + trazos({ x: -200, y: 160, w: ANCHO + 400, h: SUELO - 220 }, { n: 260, op: 0.11, largo: 70, ang: -88, ancho: 9, color: '#6a3a1a', semilla: 12 })
    + manchas({ x: -200, y: SUELO - 260, w: ANCHO + 400, h: 240 }, { n: 30, op: 0.4, tam: 200, semilla: 13, claras: 0 }),
  medio: () => vetas({ x: -200, y: SUELO + 10, w: ANCHO + 400, h: ALTO - SUELO }, { n: 30, op: 0.4, color: '#5a2a10', semilla: 14 })
    + manchas({ x: -200, y: SUELO, w: ANCHO + 400, h: ALTO - SUELO }, { n: 40, op: 0.32, tam: 220, semilla: 15 })
    + vetas({ x: 120, y: 90, w: 540, h: SUELO - 100 }, { n: 10, op: 0.36, vertical: true, semilla: 16 })
    + vetas({ x: 2470, y: 770, w: 240, h: 660 }, { n: 6, op: 0.45, vertical: true, semilla: 17 }),
});

// ---- más detalle: polvo en el rayo de la ventana, telaraña, papeles en el suelo ----
export const archivo = texturizar(archivoT, {
  fondo: () => `<g stroke="#fff" stroke-width="3" opacity=".35" fill="none"><path d="M-200 50 L200 50 M-200 50 L150 350 M-200 50 L0 420 M-200 50 L-150 430"/>
    <path d="M-140 110 Q-30 120 40 90 M-120 190 Q20 210 100 160 M-100 270 Q40 300 130 240"/></g>`,
  medio: (luz, t) => polvo({ x: 1300, y: 1100, w: 800, h: 400 }, t, { n: 26 })
    + [[900, 1600, -12], [2700, 1700, 18], [1300, 1850, 6]].map(([x, y, r]) => `<g transform="translate(${x} ${y}) rotate(${r})" stroke="${T}" stroke-width="5"><rect x="-70" y="-45" width="140" height="90" fill="#f3e4bf"/><path d="M-50 -20 h90 M-50 0 h70 M-50 20 h80" stroke-width="3" opacity=".5"/></g>`).join(''),
});
