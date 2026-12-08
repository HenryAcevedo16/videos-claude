// PERSONAJES del Short de pack.png (diseños propios; nadie real ni nada oficial de Minecraft).
//   youtuber    → sudadera morada, auriculares y cámara en la mano
//   voluntario  → voluntarios(0|1|2): camisetas de colores con un portátil
import { crearPersonaje } from './base.mjs';
import { T } from '../util.mjs';

export const youtuber = crearPersonaje({
  nombre: 'youtuber', color: '#7a4ad0', mangas: '#7a4ad0', piernas: '#2c3a5a', zapatos: '#e8e8ee', sombras: true,
  cuerpoExtra: () => `<path d="M112 240 Q150 262 188 240" fill="none" stroke="${T}" stroke-width="6"/>
    <path d="M138 250 V292 M162 250 V292" stroke="#fff" stroke-width="5" stroke-linecap="round"/>
    <rect x="108" y="318" width="84" height="40" rx="14" fill="#6a3abc" stroke="${T}" stroke-width="5"/>`,
  detras: () => `<path d="M60 168 Q40 40 150 38 Q260 40 240 168 Z" fill="#5a2aa8" stroke="${T}" stroke-width="7"/>`,
  delante: () => `<path d="M66 110 Q96 52 150 52 Q214 54 236 114 Q206 96 190 100 Q196 80 178 74 Q150 108 66 110 Z" fill="#3a2418" stroke="${T}" stroke-width="6" stroke-linejoin="round"/>
    <path d="M58 150 Q54 40 150 36 Q246 40 242 150" fill="none" stroke="#2a2a32" stroke-width="16" stroke-linecap="round"/>
    ${[58, 242].map((x) => `<rect x="${x - 17}" y="132" width="34" height="62" rx="15" fill="#e0453a" stroke="${T}" stroke-width="6"/>`).join('')}`,
  mano: (e, lado, ang) => lado === 'der'
    ? `<g transform="rotate(${-ang})"><rect x="-36" y="-30" width="62" height="46" rx="8" fill="#2a2a32" stroke="${T}" stroke-width="6"/><circle cx="-5" cy="-7" r="14" fill="#7ac8f0" stroke="${T}" stroke-width="5"/><circle cx="16" cy="-22" r="5" fill="#e0453a"/></g>` : '',
});

const COLORES = [['#2f9e6a', '#8a4a22', '#c8702a'], ['#e0803a', '#1c1420', '#1c1420'], ['#2f7ed0', '#e0b440', '#f0c858']];
export function voluntario(i = 0) {
  const [ropa, pelo, pelo2] = COLORES[i % 3];
  return crearPersonaje({
    nombre: `voluntario${i}`, color: ropa, mangas: ropa, piernas: '#3a3340', sombras: true, fase: 0.7 + i,
    cuerpoExtra: () => `<circle cx="150" cy="306" r="22" fill="#fff" stroke="${T}" stroke-width="5"/><path d="M142 300 h16 v12 h-16 Z" fill="${ropa}"/>`,
    detras: i === 1 ? () => `<path d="M62 120 Q40 230 82 262 L220 262 Q262 230 238 120 Z" fill="${pelo}" stroke="${T}" stroke-width="7"/>` : undefined,
    delante: () => `<path d="M62 118 Q74 44 150 50 Q232 46 240 122 Q206 88 166 96 Q176 74 150 70 Q130 104 62 118 Z" fill="${pelo2}" stroke="${T}" stroke-width="6" stroke-linejoin="round"/>`,
    mano: (e, lado, ang) => lado === 'der'
      ? `<g transform="rotate(${-ang})"><path d="M-42 -34 H30 V10 H-42 Z" fill="#c8ccd4" stroke="${T}" stroke-width="6"/><rect x="-34" y="-27" width="56" height="30" fill="#7ae0a0"/><path d="M-52 10 H40 L32 22 H-44 Z" fill="#9aa0aa" stroke="${T}" stroke-width="5"/></g>` : '',
  });
}
