// Genera la hoja de 3 personajes (estilo plano, contorno negro) con 5 caras cada uno.
// Uso: node aprendizaje/personajes_v2/dibujar.mjs
import sharp from 'sharp';
import { writeFileSync } from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { dirname, join } from 'node:path';

const AQUI = dirname(fileURLToPath(import.meta.url));
const T = '#1b1b1f';           // tinta del contorno
const PIEL = '#fbfaf5';
const L = 7;                   // grosor del contorno
const CX = 150, CY = 150, R = 95; // cabeza

// ---------- caras ----------
function cara(tipo, { bocaY = 0, lentes = false } = {}) {
  const ex = 33, ey = CY + 8, by = CY + 45 + bocaY;
  let s = '';
  const ceja = (x, y, ang, larga = 26) => {
    const dx = Math.cos(ang) * larga / 2, dy = Math.sin(ang) * larga / 2;
    return `<line x1="${x - dx}" y1="${y - dy}" x2="${x + dx}" y2="${y + dy}" stroke="${T}" stroke-width="8" stroke-linecap="round"/>`;
  };
  const ojoPunto = (x, y, rx = 9, ry = 12) =>
    `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${T}"/><circle cx="${x + 3}" cy="${y - 4}" r="3" fill="#fff"/>`;
  const ojoGrande = (x, y, r = 19, p = 6) =>
    `<circle cx="${x}" cy="${y}" r="${r}" fill="#fff" stroke="${T}" stroke-width="5"/><circle cx="${x}" cy="${y + 2}" r="${p}" fill="${T}"/>`;
  switch (tipo) {
    case 'normal':
      s += ojoPunto(CX - ex, ey) + ojoPunto(CX + ex, ey);
      s += ceja(CX - ex, ey - 32, -0.08) + ceja(CX + ex, ey - 32, 0.08);
      s += `<path d="M${CX - 18} ${by} Q${CX} ${by + 14} ${CX + 18} ${by}" fill="none" stroke="${T}" stroke-width="6" stroke-linecap="round"/>`;
      break;
    case 'sorpresa':
      s += ojoGrande(CX - ex, ey) + ojoGrande(CX + ex, ey);
      s += `<path d="M${CX - ex - 15} ${ey - 40} Q${CX - ex} ${ey - 54} ${CX - ex + 15} ${ey - 42}" fill="none" stroke="${T}" stroke-width="8" stroke-linecap="round"/>`;
      s += `<path d="M${CX + ex - 15} ${ey - 42} Q${CX + ex} ${ey - 54} ${CX + ex + 15} ${ey - 40}" fill="none" stroke="${T}" stroke-width="8" stroke-linecap="round"/>`;
      s += `<ellipse cx="${CX}" cy="${by + 6}" rx="11" ry="15" fill="#5a1a1a" stroke="${T}" stroke-width="5"/>`;
      break;
    case 'feliz':
      for (const x of [CX - ex, CX + ex])
        s += `<path d="M${x - 13} ${ey + 4} Q${x} ${ey - 14} ${x + 13} ${ey + 4}" fill="none" stroke="${T}" stroke-width="7" stroke-linecap="round"/>`;
      s += ceja(CX - ex, ey - 34, -0.15) + ceja(CX + ex, ey - 34, 0.15);
      s += `<path d="M${CX - 32} ${by - 6} Q${CX} ${by + 42} ${CX + 32} ${by - 6} Z" fill="#7a2222" stroke="${T}" stroke-width="5" stroke-linejoin="round"/>`;
      s += `<path d="M${CX - 14} ${by + 18} Q${CX} ${by + 8} ${CX + 14} ${by + 18} Q${CX} ${by + 28} ${CX - 14} ${by + 18}" fill="#e0606a"/>`;
      s += `<ellipse cx="${CX - 58}" cy="${ey + 24}" rx="13" ry="7" fill="#f4a3a8" opacity=".8"/><ellipse cx="${CX + 58}" cy="${ey + 24}" rx="13" ry="7" fill="#f4a3a8" opacity=".8"/>`;
      break;
    case 'susto':
      s += ojoGrande(CX - ex, ey, 17, 4) + ojoGrande(CX + ex, ey, 17, 4);
      s += ceja(CX - ex, ey - 34, 0.35) + ceja(CX + ex, ey - 34, -0.35);
      s += `<path d="M${CX - 24} ${by + 6} l8 -7 l8 7 l8 -7 l8 7 l8 -7" fill="none" stroke="${T}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>`;
      s += `<path d="M${CX + 82} ${CY - 30} q-12 20 0 26 q12 -6 0 -26 Z" fill="#8fd3ff" stroke="${T}" stroke-width="4"/>`;
      s += `<g stroke="#6aa8d8" stroke-width="4" stroke-linecap="round"><line x1="${CX - 40}" y1="${CY - 55}" x2="${CX - 40}" y2="${CY - 30}"/><line x1="${CX - 20}" y1="${CY - 60}" x2="${CX - 20}" y2="${CY - 32}"/><line x1="${CX}" y1="${CY - 62}" x2="${CX}" y2="${CY - 34}"/></g>`;
      break;
    case 'enojo':
      for (const x of [CX - ex, CX + ex])
        s += `<path d="M${x - 11} ${ey - 2} L${x + 11} ${ey - 2} L${x + 9} ${ey + 8} Q${x} ${ey + 14} ${x - 9} ${ey + 8} Z" fill="${T}"/>`;
      s += ceja(CX - ex + 2, ey - 22, 0.45, 30) + ceja(CX + ex - 2, ey - 22, -0.45, 30);
      s += `<path d="M${CX - 20} ${by + 10} Q${CX} ${by - 6} ${CX + 20} ${by + 10}" fill="none" stroke="${T}" stroke-width="6" stroke-linecap="round"/>`;
      s += `<g stroke="#e0353a" stroke-width="6" stroke-linecap="round" fill="none"><path d="M${CX + 62} ${CY - 62} q8 8 16 0"/><path d="M${CX + 62} ${CY - 50} q8 -8 16 0"/></g>`;
      break;
  }
  if (lentes) {
    s += `<g fill="none" stroke="${T}" stroke-width="5"><circle cx="${CX - ex}" cy="${ey}" r="25"/><circle cx="${CX + ex}" cy="${ey}" r="25"/><path d="M${CX - 8} ${ey - 3} Q${CX} ${ey - 9} ${CX + 8} ${ey - 3}"/></g>`;
  }
  return s;
}

// ---------- cuerpo comun ----------
function cuerpo(color, { abajo = '#3a3340', mangas = color, extra = '' } = {}) {
  return `
  <g stroke="${T}" stroke-width="${L}" stroke-linejoin="round" stroke-linecap="round">
    <rect x="112" y="355" width="26" height="62" rx="10" fill="${abajo}"/>
    <rect x="162" y="355" width="26" height="62" rx="10" fill="${abajo}"/>
    <ellipse cx="120" cy="420" rx="22" ry="12" fill="${T}"/>
    <ellipse cx="180" cy="420" rx="22" ry="12" fill="${T}"/>
    <path d="M98 238 Q150 226 202 238 L214 368 Q150 384 86 368 Z" fill="${color}"/>
    <path d="M100 250 Q78 290 72 330" fill="none" stroke-width="26"/>
    <path d="M100 250 Q78 290 72 330" fill="none" stroke="${mangas}" stroke-width="13"/>
    <path d="M200 250 Q222 290 228 330" fill="none" stroke-width="26"/>
    <path d="M200 250 Q222 290 228 330" fill="none" stroke="${mangas}" stroke-width="13"/>
    <circle cx="72" cy="336" r="14" fill="${PIEL}" stroke-width="5"/>
    <circle cx="228" cy="336" r="14" fill="${PIEL}" stroke-width="5"/>
  </g>${extra}`;
}
const cabeza = () => `<circle cx="${CX}" cy="${CY}" r="${R}" fill="${PIEL}" stroke="${T}" stroke-width="${L}"/>`;

// ---------- los 3 personajes ----------
const PERSONAJES = {
  chispa: {
    nombre: 'A · CHISPA, la historiadora',
    unico: 'Su mechón amarillo en forma de rayo (y lentes redondos)',
    dibujar: (c) => cuerpo('#24a8a6', {
      extra: `
      <g stroke="${T}" stroke-width="5" stroke-linejoin="round">
        <path d="M128 232 L150 262 L172 232 Z" fill="#fff"/>
        <path d="M138 236 L150 252 L162 236 L160 272 L150 262 L140 272 Z" fill="#e0453a"/>
        <circle cx="150" cy="300" r="7" fill="#ffcf3a"/><circle cx="150" cy="330" r="7" fill="#ffcf3a"/>
        <path d="M236 340 Q262 280 252 250 Q236 290 232 336 Z" fill="#fff"/>
      </g>`,
    }) + cabeza()
      + `<path d="M138 62 L170 14 L160 40 L188 30 L152 80 L160 54 Z" fill="#ffcf3a" stroke="${T}" stroke-width="6" stroke-linejoin="round"/>`
      + cara(c, { lentes: true }),
  },
  tito: {
    nombre: 'B · TITO, el cartero del tiempo',
    unico: 'Su bigote gigante que se mueve con su humor (y la bolsa de cartas)',
    dibujar: (c) => {
      const sube = { normal: 0, sorpresa: -8, feliz: -4, susto: 6, enojo: 4 }[c];
      const giro = { normal: 0, sorpresa: 0, feliz: -10, susto: 12, enojo: 8 }[c];
      const ala = (lado) => `<g transform="translate(${CX} ${CY + 30 + sube}) scale(${lado} 1) rotate(${giro})">
        <path d="M0 -4 C-24 -22 -56 -8 -62 22 C-46 10 -24 14 0 6 Z" fill="${T}" stroke="${T}" stroke-width="4" stroke-linejoin="round"/></g>`;
      return cuerpo('#2f4f8f', {
        extra: `
        <g stroke="${T}" stroke-width="5" stroke-linejoin="round">
          <circle cx="132" cy="285" r="6" fill="#f2c14e"/><circle cx="132" cy="320" r="6" fill="#f2c14e"/>
          <path d="M104 246 L206 348" stroke="#8a5a2b" stroke-width="12"/>
          <path d="M104 246 L206 348" stroke="${T}" stroke-width="18" opacity="0"/>
          <rect x="176" y="326" width="66" height="52" rx="8" fill="#a8703a"/>
          <path d="M184 326 L196 306 L230 312 L226 328 Z" fill="#fff"/>
          <path d="M176 340 L242 340" fill="none"/>
        </g>`,
      }) + cabeza()
        + `<g stroke="${T}" stroke-width="${L}" stroke-linejoin="round">
            <path d="M58 106 Q150 14 242 106 Z" fill="#d23b2f"/>
            <path d="M150 106 Q230 94 262 114 Q220 122 150 112 Z" fill="#9c2a22"/>
            <circle cx="150" cy="76" r="10" fill="#f2c14e" stroke-width="4"/>
          </g>`
        + cara(c, { bocaY: 22 }) + ala(1) + ala(-1);
    },
  },
  nube: {
    nombre: 'C · NUBE, la exploradora',
    unico: 'Bruno, el búho que vive en su casco y copia su cara',
    dibujar: (c) => {
      const buhoOjo = { normal: 9, sorpresa: 13, feliz: 0, susto: 12, enojo: 8 }[c];
      const ojosBuho = buhoOjo === 0
        ? `<path d="M134 22 q8 -8 16 0 M150 22 q8 -8 16 0" fill="none" stroke="${T}" stroke-width="4" stroke-linecap="round" transform="translate(-8 0)"/>`
        : `<circle cx="138" cy="20" r="${buhoOjo}" fill="#fff" stroke="${T}" stroke-width="3"/><circle cx="162" cy="20" r="${buhoOjo}" fill="#fff" stroke="${T}" stroke-width="3"/><circle cx="138" cy="21" r="${Math.max(3, buhoOjo / 3)}" fill="${T}"/><circle cx="162" cy="21" r="${Math.max(3, buhoOjo / 3)}" fill="${T}"/>`;
      return `<g stroke="${T}" stroke-width="5">
          <circle cx="62" cy="198" r="16" fill="#e2762c"/><circle cx="56" cy="226" r="14" fill="#e2762c"/><circle cx="52" cy="252" r="12" fill="#e2762c"/>
          <circle cx="238" cy="198" r="16" fill="#e2762c"/><circle cx="244" cy="226" r="14" fill="#e2762c"/><circle cx="248" cy="252" r="12" fill="#e2762c"/>
        </g>`
        + cuerpo('#7d8f3c', {
          abajo: '#6b4a2b',
          extra: `<g stroke="${T}" stroke-width="5">
            <rect x="92" y="330" width="116" height="14" fill="#6b4a2b"/>
            <rect x="140" y="328" width="20" height="18" fill="#f2c14e"/>
            <rect x="112" y="262" width="26" height="24" rx="4" fill="#90a34a"/>
            <rect x="162" y="262" width="26" height="24" rx="4" fill="#90a34a"/>
          </g>`,
        }) + cabeza()
        + `<g stroke="${T}" stroke-width="${L}" stroke-linejoin="round">
            <path d="M64 102 Q150 18 236 102 Z" fill="#dcc48e"/>
            <ellipse cx="150" cy="102" rx="112" ry="16" fill="#cdb175"/>
            <path d="M70 92 Q150 78 230 92" fill="none" stroke="#8a6a3a" stroke-width="6"/>
          </g>
          <g stroke="${T}" stroke-width="5" stroke-linejoin="round">
            <path d="M126 4 L132 -10 L140 2 Z" fill="#8a5a33"/><path d="M174 4 L168 -10 L160 2 Z" fill="#8a5a33"/>
            <ellipse cx="150" cy="30" rx="30" ry="30" fill="#a8703f"/>
            <ellipse cx="150" cy="40" rx="18" ry="16" fill="#e8cfa0" stroke-width="3"/>
            ${ojosBuho}
            <path d="M145 30 L155 30 L150 39 Z" fill="#f2a33a" stroke-width="3"/>
          </g>`
        + cara(c);
    },
  },
};

const CARAS = ['normal', 'sorpresa', 'feliz', 'susto', 'enojo'];
const NOMBRES_CARA = { normal: 'normal', sorpresa: 'sorpresa', feliz: 'feliz', susto: 'susto', enojo: 'enojo' };

export { PERSONAJES, CARAS };
const PRINCIPAL = process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href;
if (PRINCIPAL) {
// ---------- hoja ----------
const FW = 300, FH = 470, CW = 290, CH = 350; // cuerpo entero y primer plano
const filaH = 640, W = 40 + FW + 5 * (CW + 14) + 30, H = 60 + 3 * filaH;
let hoja = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
<rect width="${W}" height="${H}" fill="#efe6d2"/>
<text x="40" y="44" font-family="Arial Black, Arial" font-weight="900" font-size="30" fill="${T}">3 personajes · elige uno</text>`;
Object.values(PERSONAJES).forEach((p, i) => {
  const y0 = 70 + i * filaH;
  hoja += `<rect x="20" y="${y0}" width="${W - 40}" height="${filaH - 20}" rx="18" fill="#fffaf0" stroke="#d8ccb2" stroke-width="3"/>
  <text x="44" y="${y0 + 42}" font-family="Arial Black, Arial" font-weight="900" font-size="28" fill="${T}">${p.nombre}</text>
  <text x="44" y="${y0 + 76}" font-family="Arial" font-size="22" fill="#5a4f3c">Lo que solo tiene: ${p.unico}</text>
  <svg x="40" y="${y0 + 92}" width="${FW}" height="${FH}" viewBox="0 -30 300 470">${p.dibujar('normal')}</svg>`;
  CARAS.forEach((c, k) => {
    const x = 40 + FW + 20 + k * (CW + 14);
    hoja += `<rect x="${x}" y="${y0 + 110}" width="${CW}" height="${CH + 50}" rx="14" fill="#f3ead8"/>
    <svg x="${x}" y="${y0 + 115}" width="${CW}" height="${CH}" viewBox="30 -32 240 290">${p.dibujar(c)}</svg>
    <text x="${x + CW / 2}" y="${y0 + 110 + CH + 38}" text-anchor="middle" font-family="Arial" font-weight="700" font-size="24" fill="${T}">${NOMBRES_CARA[c]}</text>`;
  });
});
hoja += '</svg>';

writeFileSync(join(AQUI, 'hoja_personajes.svg'), hoja);
await sharp(Buffer.from(hoja)).png().toFile(join(AQUI, 'hoja_personajes.png'));
// cada personaje suelto, grande
for (const [id, p] of Object.entries(PERSONAJES)) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="600" height="940" viewBox="0 -30 300 470"><rect x="0" y="-30" width="300" height="470" fill="#efe6d2"/>${p.dibujar('normal')}</svg>`;
  await sharp(Buffer.from(svg)).png().toFile(join(AQUI, `${id}.png`));
}
console.log('listo', W, H);
}
