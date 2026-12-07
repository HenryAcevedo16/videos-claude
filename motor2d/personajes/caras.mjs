// CARAS compartidas por todos los personajes de cabeza redonda (centro 150,150 · radio 95).
// Caras: normal, sorpresa, feliz, susto, enojo, pensando, dormido, triste, malvado.
// Opciones: boca (0 cerrada … 1 muy abierta, para hablar), parpadeo (true = ojos cerrados),
//           bocaY (bajar la boca, p. ej. por un bigote), lentes, mirada (-1 izquierda … 1 derecha).
import { T } from '../util.mjs';

const CX = 150, CY = 150;
export const CARAS = ['normal', 'sorpresa', 'feliz', 'susto', 'enojo', 'pensando', 'dormido', 'triste', 'malvado'];

export function cara(tipo, { boca = 0, parpadeo = false, bocaY = 0, lentes = false, mirada = 0 } = {}) {
  const ex = 33, ey = CY + 8, by = CY + 45 + bocaY, mx = mirada * 6;
  let s = '';
  const ceja = (x, y, ang, larga = 26) => {
    const dx = Math.cos(ang) * larga / 2, dy = Math.sin(ang) * larga / 2;
    return `<line x1="${x - dx}" y1="${y - dy}" x2="${x + dx}" y2="${y + dy}" stroke="${T}" stroke-width="8" stroke-linecap="round"/>`;
  };
  const cerrado = (x, y) => `<path d="M${x - 12} ${y + 2} Q${x} ${y + 8} ${x + 12} ${y + 2}" fill="none" stroke="${T}" stroke-width="6" stroke-linecap="round"/>`;
  const ojoPunto = (x, y, rx = 9, ry = 12) => parpadeo ? cerrado(x, y)
    : `<ellipse cx="${x + mx}" cy="${y}" rx="${rx}" ry="${ry}" fill="${T}"/><circle cx="${x + mx + 3}" cy="${y - 4}" r="3" fill="#fff"/>`;
  const ojoGrande = (x, y, r = 19, p = 6) =>
    `<circle cx="${x}" cy="${y}" r="${r}" fill="#fff" stroke="${T}" stroke-width="5"/><circle cx="${x + mx * 0.8}" cy="${y + 2}" r="${p}" fill="${T}"/>`;
  // boca abierta de hablar (se usa en las caras que no tienen boca propia abierta)
  const bocaHabla = (ancho = 1) => {
    const h = 6 + 18 * boca;
    return `<ellipse cx="${CX}" cy="${by + 4}" rx="${(13 + 6 * boca) * ancho}" ry="${h / 2 + 2}" fill="#6a1c1c" stroke="${T}" stroke-width="5"/>
      ${boca > 0.5 ? `<ellipse cx="${CX}" cy="${by + 4 + h / 4}" rx="${8 * ancho}" ry="${h / 5}" fill="#e0606a"/>` : ''}`;
  };
  const habla = boca > 0.15;

  switch (tipo) {
    case 'normal':
      s += ojoPunto(CX - ex, ey) + ojoPunto(CX + ex, ey);
      s += ceja(CX - ex, ey - 32, -0.08) + ceja(CX + ex, ey - 32, 0.08);
      s += habla ? bocaHabla() : `<path d="M${CX - 18} ${by} Q${CX} ${by + 14} ${CX + 18} ${by}" fill="none" stroke="${T}" stroke-width="6" stroke-linecap="round"/>`;
      break;
    case 'sorpresa':
      s += ojoGrande(CX - ex, ey) + ojoGrande(CX + ex, ey);
      s += `<path d="M${CX - ex - 15} ${ey - 40} Q${CX - ex} ${ey - 54} ${CX - ex + 15} ${ey - 42}" fill="none" stroke="${T}" stroke-width="8" stroke-linecap="round"/>`;
      s += `<path d="M${CX + ex - 15} ${ey - 42} Q${CX + ex} ${ey - 54} ${CX + ex + 15} ${ey - 40}" fill="none" stroke="${T}" stroke-width="8" stroke-linecap="round"/>`;
      s += `<ellipse cx="${CX}" cy="${by + 6}" rx="${11 + 3 * boca}" ry="${15 + 5 * boca}" fill="#5a1a1a" stroke="${T}" stroke-width="5"/>`;
      break;
    case 'feliz':
      for (const x of [CX - ex, CX + ex])
        s += `<path d="M${x - 13} ${ey + 4} Q${x} ${ey - 14} ${x + 13} ${ey + 4}" fill="none" stroke="${T}" stroke-width="7" stroke-linecap="round"/>`;
      s += ceja(CX - ex, ey - 34, -0.15) + ceja(CX + ex, ey - 34, 0.15);
      {
        const abre = 42 - (habla ? 18 * (1 - boca) : 0);
        s += `<path d="M${CX - 32} ${by - 6} Q${CX} ${by + abre} ${CX + 32} ${by - 6} Z" fill="#7a2222" stroke="${T}" stroke-width="5" stroke-linejoin="round"/>`;
        if (abre > 30) s += `<path d="M${CX - 14} ${by + 18} Q${CX} ${by + 8} ${CX + 14} ${by + 18} Q${CX} ${by + 28} ${CX - 14} ${by + 18}" fill="#e0606a"/>`;
      }
      s += `<ellipse cx="${CX - 58}" cy="${ey + 24}" rx="13" ry="7" fill="#f4a3a8" opacity=".8"/><ellipse cx="${CX + 58}" cy="${ey + 24}" rx="13" ry="7" fill="#f4a3a8" opacity=".8"/>`;
      break;
    case 'susto':
      s += ojoGrande(CX - ex, ey, 17, 4) + ojoGrande(CX + ex, ey, 17, 4);
      s += ceja(CX - ex, ey - 34, 0.35) + ceja(CX + ex, ey - 34, -0.35);
      s += habla ? bocaHabla(0.9)
        : `<path d="M${CX - 24} ${by + 6} l8 -7 l8 7 l8 -7 l8 7 l8 -7" fill="none" stroke="${T}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>`;
      s += `<path d="M${CX + 82} ${CY - 30} q-12 20 0 26 q12 -6 0 -26 Z" fill="#8fd3ff" stroke="${T}" stroke-width="4"/>`;
      s += `<g stroke="#6aa8d8" stroke-width="4" stroke-linecap="round"><line x1="${CX - 40}" y1="${CY - 55}" x2="${CX - 40}" y2="${CY - 30}"/><line x1="${CX - 20}" y1="${CY - 60}" x2="${CX - 20}" y2="${CY - 32}"/><line x1="${CX}" y1="${CY - 62}" x2="${CX}" y2="${CY - 34}"/></g>`;
      break;
    case 'enojo':
      for (const x of [CX - ex, CX + ex])
        s += parpadeo ? cerrado(x, ey) : `<path d="M${x - 11 + mx} ${ey - 2} L${x + 11 + mx} ${ey - 2} L${x + 9 + mx} ${ey + 8} Q${x + mx} ${ey + 14} ${x - 9 + mx} ${ey + 8} Z" fill="${T}"/>`;
      s += ceja(CX - ex + 2, ey - 22, 0.45, 30) + ceja(CX + ex - 2, ey - 22, -0.45, 30);
      s += habla ? bocaHabla(0.9) : `<path d="M${CX - 20} ${by + 10} Q${CX} ${by - 6} ${CX + 20} ${by + 10}" fill="none" stroke="${T}" stroke-width="6" stroke-linecap="round"/>`;
      s += `<g stroke="#e0353a" stroke-width="6" stroke-linecap="round" fill="none"><path d="M${CX + 62} ${CY - 62} q8 8 16 0"/><path d="M${CX + 62} ${CY - 50} q8 -8 16 0"/></g>`;
      break;
    case 'pensando':
      s += ojoPunto(CX - ex, ey - 4, 8, 10) + ojoPunto(CX + ex, ey - 4, 8, 10);
      s += ceja(CX - ex, ey - 36, -0.25) + ceja(CX + ex, ey - 30, 0.05);
      s += habla ? bocaHabla(0.8) : `<path d="M${CX - 12} ${by + 4} L${CX + 16} ${by - 2}" stroke="${T}" stroke-width="6" stroke-linecap="round"/>`;
      break;
    case 'triste':
      for (const x of [CX - ex, CX + ex]) s += parpadeo ? cerrado(x, ey + 4) : `<ellipse cx="${x + mx}" cy="${ey + 4}" rx="8" ry="9" fill="${T}"/>`;
      s += ceja(CX - ex, ey - 26, -0.4) + ceja(CX + ex, ey - 26, 0.4);
      s += habla ? bocaHabla(0.8) : `<path d="M${CX - 18} ${by + 10} Q${CX} ${by - 4} ${CX + 18} ${by + 10}" fill="none" stroke="${T}" stroke-width="6" stroke-linecap="round"/>`;
      break;
    case 'malvado':
      for (const x of [CX - ex, CX + ex])
        s += `<path d="M${x - 13} ${ey - 2} Q${x} ${ey + 10} ${x + 13} ${ey - 2} Z" fill="${T}"/>`;
      s += ceja(CX - ex + 2, ey - 20, 0.5, 30) + ceja(CX + ex - 2, ey - 20, -0.5, 30);
      s += habla ? bocaHabla(0.9) : `<path d="M${CX - 30} ${by - 4} Q${CX} ${by + 26} ${CX + 34} ${by - 12}" fill="#fff" stroke="${T}" stroke-width="6" stroke-linejoin="round"/>`;
      break;
    case 'dormido':
      s += cerrado(CX - ex, ey) + cerrado(CX + ex, ey);
      s += `<ellipse cx="${CX}" cy="${by + 4}" rx="8" ry="6" fill="#6a1c1c" stroke="${T}" stroke-width="4"/>`;
      s += `<text x="${CX + 70}" y="${CY - 60}" font-family="Arial Black, Arial" font-size="34" fill="#4a6aa8" stroke="${T}" stroke-width="2">z</text>`;
      break;
  }
  if (lentes) {
    s += `<g fill="none" stroke="${T}" stroke-width="5"><circle cx="${CX - ex}" cy="${ey}" r="25"/><circle cx="${CX + ex}" cy="${ey}" r="25"/><path d="M${CX - 8} ${ey - 3} Q${CX} ${ey - 9} ${CX + 8} ${ey - 3}"/></g>`;
  }
  return s;
}
