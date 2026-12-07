// 3 lugares planos (1080x1920, vertical) con Chispa dentro.
// Uso: node aprendizaje/lugares_v2/dibujar_lugares.mjs
import sharp from 'sharp';
import { writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { PERSONAJES } from '../personajes_v2/dibujar.mjs';

const AQUI = dirname(fileURLToPath(import.meta.url));
const T = '#1b1b1f';
const W = 1080, H = 1920;

// numeros "al azar" pero siempre iguales
let semilla = 7;
const azar = () => ((semilla = (semilla * 9301 + 49297) % 233280) / 233280);

const chispa = (x, y, ancho, cara = 'normal') =>
  `<svg x="${x}" y="${y}" width="${ancho}" height="${ancho * 470 / 300}" viewBox="0 -30 300 470">${PERSONAJES.chispa.dibujar(cara)}</svg>`;
const sombra = (cx, cy, rx) => `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${rx * 0.16}" fill="#000" opacity=".22"/>`;

function engranaje(cx, cy, r, dientes, color, oscuro, giro = 0) {
  const pts = [];
  const rd = r * 1.14;
  for (let i = 0; i < dientes * 4; i++) {
    const a = (i / (dientes * 4)) * Math.PI * 2 + giro;
    const rr = (i % 4 === 1 || i % 4 === 2) ? rd : r;
    pts.push(`${(cx + Math.cos(a) * rr).toFixed(1)},${(cy + Math.sin(a) * rr).toFixed(1)}`);
  }
  let rayos = '';
  for (let k = 0; k < 5; k++) {
    const a = k / 5 * Math.PI * 2 + giro;
    rayos += `<line x1="${cx}" y1="${cy}" x2="${cx + Math.cos(a) * r * 0.72}" y2="${cy + Math.sin(a) * r * 0.72}" stroke="${oscuro}" stroke-width="${r * 0.14}" stroke-linecap="round"/>`;
  }
  return `<g stroke="${T}" stroke-width="7" stroke-linejoin="round">
    <polygon points="${pts.join(' ')}" fill="${color}"/>
    <circle cx="${cx}" cy="${cy}" r="${r * 0.78}" fill="${oscuro}" stroke-width="5"/>
    <circle cx="${cx}" cy="${cy}" r="${r * 0.62}" fill="${color}" stroke-width="5"/>
    </g>${rayos}<circle cx="${cx}" cy="${cy}" r="${r * 0.16}" fill="#5a3f14" stroke="${T}" stroke-width="5"/>`;
}

function nube(x, y, s, color = '#fff6ea') {
  return `<path transform="translate(${x} ${y}) scale(${s})" d="M0 40 Q-10 0 30 4 Q44 -26 82 -8 Q112 -24 128 10 Q164 12 156 40 Z" fill="${color}" stroke="${T}" stroke-width="${5 / s}" stroke-linejoin="round"/>`;
}

// ================= A · LA AZOTEA AL ATARDECER =================
function azotea() {
  semilla = 3;
  let s = `<defs>
    <linearGradient id="cieloA" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#5d4f96"/><stop offset=".45" stop-color="#e98670"/><stop offset=".75" stop-color="#ffc98a"/></linearGradient>
    <radialGradient id="solA"><stop offset=".55" stop-color="#fff2c4"/><stop offset="1" stop-color="#ffd27a" stop-opacity="0"/></radialGradient>
  </defs>
  <rect width="${W}" height="${H}" fill="url(#cieloA)"/>
  <circle cx="760" cy="860" r="260" fill="url(#solA)" opacity=".8"/>
  <circle cx="760" cy="860" r="120" fill="#fff2c4" stroke="${T}" stroke-width="6"/>
  ${nube(90, 260, 1.6)}${nube(640, 420, 1.2, '#ffe2d0')}${nube(330, 600, 0.9, '#ffd6c0')}`;
  // pajaros
  for (const [x, y] of [[220, 520], [290, 480], [860, 300]])
    s += `<path d="M${x - 22} ${y} q11 -12 22 0 q11 -12 22 0" fill="none" stroke="${T}" stroke-width="6" stroke-linecap="round"/>`;
  // ciudad lejana
  let x = -20;
  while (x < W) {
    const w = 70 + azar() * 70, h = 120 + azar() * 160, base = 1210;
    s += `<g stroke="#6b3d4a" stroke-width="4" stroke-linejoin="round">
      <rect x="${x}" y="${base - h}" width="${w}" height="${h}" fill="#d7957f"/>
      <path d="M${x - 8} ${base - h} L${x + w / 2} ${base - h - 50 - azar() * 30} L${x + w + 8} ${base - h} Z" fill="#b8503f"/>
      <rect x="${x + w * 0.3}" y="${base - h + 30}" width="${w * 0.18}" height="26" fill="#ffe0a0"/>
      <rect x="${x + w * 0.6}" y="${base - h + 30}" width="${w * 0.18}" height="26" fill="#a86a62"/></g>`;
    x += w - 6;
  }
  // torres de reloj
  const torre = (tx, tw, top, tono) => `<g stroke="${T}" stroke-width="7" stroke-linejoin="round">
    <rect x="${tx}" y="${top}" width="${tw}" height="${1220 - top}" fill="${tono}"/>
    <path d="M${tx - 16} ${top} L${tx + tw / 2} ${top - tw * 1.1} L${tx + tw + 16} ${top} Z" fill="#9e3b30"/>
    <circle cx="${tx + tw / 2}" cy="${top + tw * 0.75}" r="${tw * 0.36}" fill="#fff6da"/>
    <line x1="${tx + tw / 2}" y1="${top + tw * 0.75}" x2="${tx + tw / 2}" y2="${top + tw * 0.48}" stroke-width="6"/>
    <line x1="${tx + tw / 2}" y1="${top + tw * 0.75}" x2="${tx + tw * 0.7}" y2="${top + tw * 0.75}" stroke-width="6"/>
    <rect x="${tx + tw * 0.3}" y="${top + tw * 1.4}" width="${tw * 0.4}" height="${tw * 0.6}" rx="${tw * 0.2}" fill="#6b3d3a"/></g>`;
  s += torre(150, 150, 620, '#e0b48a') + torre(900, 110, 820, '#d9a882');
  // muro de ladrillo
  s += `<rect x="-10" y="1180" width="${W + 20}" height="130" fill="#b5553f" stroke="${T}" stroke-width="8"/>`;
  for (let fila = 0; fila < 4; fila++)
    for (let c = -1; c < 14; c++)
      s += `<rect x="${c * 84 + (fila % 2) * 42}" y="${1190 + fila * 30}" width="76" height="24" rx="3" fill="${fila % 2 ? '#c56a50' : '#bd5f48'}"/>`;
  s += `<rect x="-10" y="1166" width="${W + 20}" height="28" fill="#d58a6a" stroke="${T}" stroke-width="8"/>`;
  // suelo de baldosas
  s += `<path d="M0 1310 L${W} 1310 L${W} ${H} L0 ${H} Z" fill="#d49563" stroke="${T}" stroke-width="8"/>`;
  for (let i = 0; i < 9; i++) {
    const y = 1310 + Math.pow(i / 8, 1.6) * 610;
    s += `<line x1="0" y1="${y}" x2="${W}" y2="${y}" stroke="#a8693f" stroke-width="5"/>`;
  }
  for (let i = -6; i <= 6; i++)
    s += `<line x1="${540 + i * 70}" y1="1310" x2="${540 + i * 260}" y2="${H}" stroke="#a8693f" stroke-width="5"/>`;
  // luces de fiesta
  s += `<g stroke="${T}" stroke-width="10" stroke-linecap="round"><line x1="70" y1="1330" x2="70" y2="880"/><line x1="1010" y1="1330" x2="1010" y2="880"/></g>
  <path d="M70 900 Q540 1060 1010 900" fill="none" stroke="${T}" stroke-width="4"/>`;
  for (let i = 1; i < 12; i++) {
    const t = i / 12, bx = 70 + t * 940, by = 900 + 4 * t * (1 - t) * 160 * 0.98;
    const col = ['#ffd25a', '#ff8a6a', '#8fe0d0', '#fff3b0'][i % 4];
    s += `<circle cx="${bx}" cy="${by}" r="26" fill="${col}" opacity=".35"/><circle cx="${bx}" cy="${by + 6}" r="13" fill="${col}" stroke="${T}" stroke-width="4"/>`;
  }
  // catalejo y maceta
  s += `<g stroke="${T}" stroke-width="7" stroke-linejoin="round" stroke-linecap="round">
    <line x1="880" y1="1560" x2="830" y2="1700" /><line x1="880" y1="1560" x2="930" y2="1700"/><line x1="880" y1="1560" x2="880" y2="1710"/>
    <rect x="800" y="1500" width="190" height="44" rx="12" fill="#b8863b" transform="rotate(-24 880 1522)"/>
    <rect x="950" y="1460" width="50" height="56" rx="8" fill="#8a6024" transform="rotate(-24 975 1488)"/>
    <path d="M130 1600 L250 1600 L230 1720 L150 1720 Z" fill="#c4643f"/>
    <circle cx="160" cy="1550" r="50" fill="#4f9a4a"/><circle cx="220" cy="1540" r="48" fill="#5bab52"/><circle cx="190" cy="1500" r="46" fill="#67b85c"/></g>`;
  s += sombra(540, 1790, 190) + chispa(330, 1110, 420, 'feliz');
  return s;
}

// ================= B · EL ARCHIVO (biblioteca de Chispa) =================
function archivo() {
  semilla = 11;
  let s = `<defs>
    <linearGradient id="cieloB" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6fb6ea"/><stop offset="1" stop-color="#cfe9fb"/></linearGradient>
    <linearGradient id="luzB" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff3c8" stop-opacity=".55"/><stop offset="1" stop-color="#fff3c8" stop-opacity="0"/></linearGradient>
  </defs>
  <rect width="${W}" height="${H}" fill="#e6c08e"/>`;
  for (let i = 0; i < 14; i++) s += `<rect x="${i * 80}" y="0" width="30" height="1400" fill="#dcb27f"/>`;
  // ventana en arco con ciudad
  s += `<g stroke="${T}" stroke-width="10" stroke-linejoin="round">
    <path d="M330 1060 L330 420 Q540 180 750 420 L750 1060 Z" fill="url(#cieloB)"/></g>
    ${nube(380, 420, 0.9)}${nube(560, 560, 0.7)}
    <g stroke="#4b6b8a" stroke-width="4"><rect x="350" y="860" width="90" height="200" fill="#9fc3dd"/><path d="M340 860 L395 800 L450 860 Z" fill="#7fa8c8"/>
    <rect x="470" y="760" width="70" height="300" fill="#a9cbe3"/><path d="M462 760 L505 680 L548 760 Z" fill="#7fa8c8"/>
    <rect x="570" y="900" width="160" height="160" fill="#9fc3dd"/><path d="M560 900 L650 840 L740 900 Z" fill="#7fa8c8"/></g>
    <g stroke="${T}" stroke-width="10"><path d="M330 1060 L330 420 Q540 180 750 420 L750 1060 Z" fill="none"/>
    <line x1="540" y1="300" x2="540" y2="1060"/><line x1="330" y1="700" x2="750" y2="700"/></g>
    <rect x="300" y="1050" width="480" height="40" rx="8" fill="#9a6a3a" stroke="${T}" stroke-width="8"/>
    <path d="M330 1090 L750 1090 L980 1920 L100 1920 Z" fill="url(#luzB)"/>`;
  // estanterias
  const estante = (x0, w) => {
    let e = `<rect x="${x0}" y="80" width="${w}" height="1360" fill="#7a4a26" stroke="${T}" stroke-width="10"/>`;
    for (let f = 0; f < 6; f++) {
      const y = 120 + f * 220;
      let bx = x0 + 20;
      while (bx < x0 + w - 40) {
        const bw = 24 + azar() * 26, bh = 120 + azar() * 70;
        const col = ['#c94a3a', '#3d6fa8', '#e0a83a', '#4f8f4f', '#7a4f9a', '#d97a4a', '#2f8f8a'][Math.floor(azar() * 7)];
        const inclin = azar() < 0.1 ? 8 : 0;
        e += `<rect x="${bx}" y="${y + 190 - bh}" width="${bw}" height="${bh}" fill="${col}" stroke="${T}" stroke-width="5" transform="rotate(${inclin} ${bx} ${y + 190})"/>
          <line x1="${bx + 5}" y1="${y + 210 - bh}" x2="${bx + bw - 5}" y2="${y + 210 - bh}" stroke="#f3d98a" stroke-width="4"/>`;
        bx += bw + 2;
      }
      e += `<rect x="${x0}" y="${y + 190}" width="${w}" height="30" fill="#5a3418" stroke="${T}" stroke-width="7"/>`;
    }
    return e;
  };
  s += estante(-30, 300) + estante(810, 300);
  // lampara colgante
  s += `<line x1="540" y1="0" x2="540" y2="150" stroke="${T}" stroke-width="6"/>
    <circle cx="540" cy="215" r="90" fill="#ffe6a0" opacity=".35"/>
    <path d="M480 150 L600 150 L640 230 L440 230 Z" fill="#2f8f6a" stroke="${T}" stroke-width="8" stroke-linejoin="round"/>
    <ellipse cx="540" cy="236" rx="40" ry="14" fill="#fff3c0" stroke="${T}" stroke-width="5"/>`;
  // suelo de madera y alfombra
  s += `<rect x="-10" y="1430" width="${W + 20}" height="500" fill="#a86c3c" stroke="${T}" stroke-width="8"/>`;
  for (let i = 0; i < 6; i++) s += `<line x1="0" y1="${1470 + i * 80}" x2="${W}" y2="${1470 + i * 80}" stroke="#8a5530" stroke-width="5"/>`;
  s += `<ellipse cx="420" cy="1760" rx="380" ry="110" fill="#b8363a" stroke="${T}" stroke-width="8"/>
    <ellipse cx="420" cy="1760" rx="320" ry="80" fill="none" stroke="#f2c14e" stroke-width="8"/>`;
  // escritorio con globo, vela y pergaminos
  s += `<g stroke="${T}" stroke-width="9" stroke-linejoin="round" stroke-linecap="round">
    <rect x="610" y="1420" width="420" height="40" rx="8" fill="#8a5530"/>
    <rect x="630" y="1460" width="380" height="250" fill="#7a4a26"/>
    <rect x="660" y="1490" width="150" height="60" rx="6" fill="#8a5530"/><circle cx="735" cy="1520" r="8" fill="#f2c14e"/>
    <line x1="700" y1="1330" x2="700" y2="1420"/><path d="M670 1420 L730 1420" />
    <circle cx="700" cy="1290" r="62" fill="#4f9ad0"/>
    <path d="M660 1260 Q690 1240 700 1280 Q720 1300 690 1330 Q665 1310 660 1260 Z M720 1240 Q750 1250 755 1290 Q735 1300 725 1270 Z" fill="#6ab35a" stroke-width="5"/>
    <path d="M630 1290 Q700 1210 770 1290" fill="none" stroke="#c9973a" stroke-width="10"/>
    <rect x="800" y="1380" width="150" height="40" rx="18" fill="#f3e4bf"/>
    <rect x="830" y="1340" width="110" height="40" rx="18" fill="#efdcb0"/>
    <rect x="965" y="1340" width="30" height="80" fill="#fff6e0"/>
    <path d="M980 1300 Q965 1320 980 1340 Q995 1320 980 1300 Z" fill="#ffb13a" stroke-width="5"/></g>
    <circle cx="980" cy="1320" r="50" fill="#ffd27a" opacity=".3"/>`;
  s += sombra(380, 1795, 180) + chispa(180, 1130, 400, 'normal');
  return s;
}

// ================= C · DENTRO DE LA TORRE DEL RELOJ =================
function torreReloj() {
  semilla = 21;
  let s = `<defs>
    <radialGradient id="vidrioC" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#fff8dc"/><stop offset=".8" stop-color="#ffe2a0"/><stop offset="1" stop-color="#f5c46a"/></radialGradient>
    <linearGradient id="rayoC" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff1b8" stop-opacity=".5"/><stop offset="1" stop-color="#fff1b8" stop-opacity="0"/></linearGradient>
  </defs>
  <rect width="${W}" height="${H}" fill="#5a3b2e"/>`;
  // pared de piedra
  for (let f = 0; f < 22; f++)
    for (let c = -1; c < 9; c++)
      s += `<rect x="${c * 140 + (f % 2) * 70}" y="${f * 70}" width="132" height="62" rx="8" fill="${['#6e4a3a', '#664335', '#74503d'][(f + c + 3) % 3]}"/>`;
  // esfera del reloj vista desde dentro
  const cx = 540, cy = 640, r = 380;
  s += `<circle cx="${cx}" cy="${cy}" r="${r + 40}" fill="#3a2a22" stroke="${T}" stroke-width="10"/>
    <circle cx="${cx}" cy="${cy}" r="${r}" fill="url(#vidrioC)" stroke="${T}" stroke-width="10"/>
    <g stroke="#d9a84a" stroke-width="4" opacity=".7"><path d="M${cx - r} ${cy + 140} L${cx - 220} ${cy + 60} L${cx - 120} ${cy + 120} L${cx - 20} ${cy + 20} L${cx + 120} ${cy + 110} L${cx + 260} ${cy + 40} L${cx + r} ${cy + 130}" fill="none"/></g>`;
  const rom = ['XII', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI'];
  rom.forEach((n, i) => {
    const a = i / 12 * Math.PI * 2 - Math.PI / 2;
    const x = cx + Math.cos(a) * r * 0.8, y = cy + Math.sin(a) * r * 0.8 + 16;
    s += `<text x="${x}" y="${y}" text-anchor="middle" font-family="Georgia, serif" font-weight="700" font-size="54" fill="#3a2a22">${n}</text>`;
  });
  for (let k = 0; k < 12; k++) {
    const a = k / 12 * Math.PI * 2;
    s += `<line x1="${cx + Math.cos(a) * r}" y1="${cy + Math.sin(a) * r}" x2="${cx + Math.cos(a) * r * 0.25}" y2="${cy + Math.sin(a) * r * 0.25}" stroke="${T}" stroke-width="5" opacity=".35"/>`;
  }
  s += `<g stroke="${T}" stroke-width="22" stroke-linecap="round"><line x1="${cx}" y1="${cy}" x2="${cx - 150}" y2="${cy - 200}"/></g>
    <g stroke="${T}" stroke-width="14" stroke-linecap="round"><line x1="${cx}" y1="${cy}" x2="${cx + 250}" y2="${cy + 60}"/></g>
    <circle cx="${cx}" cy="${cy}" r="34" fill="#c9973a" stroke="${T}" stroke-width="8"/>`;
  // rayo de luz
  s += `<path d="M${cx - 300} ${cy + 200} L${cx + 300} ${cy + 200} L${cx + 520} ${H} L${cx - 520} ${H} Z" fill="url(#rayoC)"/>`;
  // engranajes
  s += engranaje(80, 1150, 220, 14, '#c9973a', '#8a6420', 0.1) + engranaje(370, 1010, 110, 9, '#d6a64a', '#8a6420', 0.3)
     + engranaje(1000, 1200, 190, 12, '#c9973a', '#8a6420', 0.2) + engranaje(1010, 160, 150, 11, '#b88a32', '#7a5818', 0);
  // viga y cuerda con campana chica
  s += `<rect x="-10" y="1380" width="${W + 20}" height="70" fill="#7a4a26" stroke="${T}" stroke-width="9"/>
    <g stroke="${T}" stroke-width="7"><circle cx="200" cy="1415" r="9" fill="#3a2a22"/><circle cx="880" cy="1415" r="9" fill="#3a2a22"/></g>`;
  // suelo de tablones
  s += `<rect x="-10" y="1450" width="${W + 20}" height="480" fill="#8a5a34" stroke="${T}" stroke-width="8"/>`;
  for (let i = 0; i < 12; i++) s += `<line x1="${i * 100}" y1="1450" x2="${i * 100 - 40}" y2="${H}" stroke="#6b4426" stroke-width="5"/>`;
  // paloma en la viga
  s += `<g stroke="${T}" stroke-width="6" stroke-linejoin="round" transform="translate(800 1300)">
    <ellipse cx="0" cy="40" rx="60" ry="40" fill="#b9b9c8"/><circle cx="45" cy="0" r="28" fill="#c9c9d6"/>
    <path d="M70 0 L92 8 L70 14 Z" fill="#f2a33a"/><circle cx="52" cy="-4" r="5" fill="${T}" stroke="none"/>
    <path d="M-20 30 Q10 10 30 40 Q0 60 -20 30 Z" fill="#9d9db0"/>
    <line x1="-10" y1="78" x2="-10" y2="90"/><line x1="15" y1="78" x2="15" y2="90"/></g>`;
  // cofre con cartas
  s += `<g stroke="${T}" stroke-width="8" stroke-linejoin="round">
    <rect x="740" y="1620" width="250" height="150" rx="10" fill="#9a5a2a"/>
    <path d="M740 1620 Q865 1540 990 1620 Z" fill="#b06a32"/>
    <rect x="845" y="1640" width="40" height="50" rx="6" fill="#f2c14e"/></g>`;
  s += sombra(430, 1800, 190) + chispa(230, 1150, 400, 'sorpresa');
  return s;
}

const LUGARES = [
  ['A · La azotea al atardecer', azotea],
  ['B · El archivo (su biblioteca)', archivo],
  ['C · Dentro de la torre del reloj', torreReloj],
];

const esc = 0.42, PW = W * esc, PH = H * esc, M = 40;
const HW = M + 3 * (PW + M), HH = 110 + PH + 70;
let hoja = `<svg xmlns="http://www.w3.org/2000/svg" width="${HW}" height="${HH}">
  <rect width="${HW}" height="${HH}" fill="#efe6d2"/>
  <text x="${M}" y="62" font-family="Arial Black, Arial" font-weight="900" font-size="38" fill="${T}">3 lugares para Chispa · elige uno</text>`;
for (const [i, [nombre, fn]] of LUGARES.entries()) {
  const x = M + i * (PW + M), y = 100;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">${fn()}</svg>`;
  const archivoPng = join(AQUI, `lugar_${'abc'[i]}.png`);
  await sharp(Buffer.from(svg)).png().toFile(archivoPng);
  hoja += `<rect x="${x - 6}" y="${y - 6}" width="${PW + 12}" height="${PH + 12}" rx="14" fill="${T}"/>
    <svg x="${x}" y="${y}" width="${PW}" height="${PH}" viewBox="0 0 ${W} ${H}">${fn()}</svg>
    <text x="${x + PW / 2}" y="${y + PH + 52}" text-anchor="middle" font-family="Arial Black, Arial" font-weight="900" font-size="28" fill="${T}">${nombre}</text>`;
}
hoja += '</svg>';
writeFileSync(join(AQUI, 'hoja_lugares.svg'), hoja);
await sharp(Buffer.from(hoja)).png().toFile(join(AQUI, 'hoja_lugares.png'));
console.log('listo', Math.round(HW), Math.round(HH));
